// The admin editor's form model: which fields each content kind has, and the conversion between a stored record
// and the strings the inputs hold. Lists in `jsonb` are edited as JSON text (see docs/data-model/).
import { type AdminInput, type AdminKind, type AdminRecord } from '../api/admin'
import { type MessageKey } from '../i18n'

export type FieldKind = 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'json'

export type FieldSpec = {
  name: string
  kind: FieldKind
  /** For a select: the stored values and the message key of each one's label. */
  options?: readonly { value: string; label: MessageKey }[]
  /** An empty text field is stored as null. */
  optional?: boolean
  /** For a json field: the stored value must be a list (otherwise an object). */
  list?: boolean
}

const STATUS = [
  { value: 'draft', label: 'admin.status.draft' },
  { value: 'published', label: 'admin.status.published' },
] as const
const AGE_GROUPS = [
  { value: 'primary', label: 'ageGroup.primary' },
  { value: 'secondary', label: 'ageGroup.secondary' },
  { value: 'high_school', label: 'ageGroup.high_school' },
] as const
const DIFFICULTIES = [
  { value: '1', label: 'difficulty.1' },
  { value: '2', label: 'difficulty.2' },
  { value: '3', label: 'difficulty.3' },
] as const
const DOMAINS = [
  { value: 'smart_home', label: 'domain.smart_home' },
  { value: 'smart_city', label: 'domain.smart_city' },
  { value: 'smart_farm', label: 'domain.smart_farm' },
  { value: 'health', label: 'domain.health' },
  { value: 'environment', label: 'domain.environment' },
] as const
const TOPICS = [
  { value: 'acid_base', label: 'topic.acid_base' },
  { value: 'gases', label: 'topic.gases' },
  { value: 'colour_change', label: 'topic.colour_change' },
  { value: 'mixtures', label: 'topic.mixtures' },
  { value: 'crystals', label: 'topic.crystals' },
] as const

const COMMON_HEAD: FieldSpec[] = [
  { name: 'slug', kind: 'text' },
  { name: 'status', kind: 'select', options: STATUS },
  { name: 'sortOrder', kind: 'number' },
  { name: 'name', kind: 'text' },
  { name: 'shortDescription', kind: 'textarea' },
]

export const FIELDS: Record<AdminKind, FieldSpec[]> = {
  'case-studies': [
    ...COMMON_HEAD,
    { name: 'storySetting', kind: 'textarea' },
    { name: 'storyProblem', kind: 'textarea' },
    { name: 'storyStakes', kind: 'textarea' },
    { name: 'realWorldNote', kind: 'textarea', optional: true },
    { name: 'mission', kind: 'textarea' },
    { name: 'coverImageAlt', kind: 'text' },
    { name: 'locationName', kind: 'text' },
    { name: 'countryCode', kind: 'text' },
    { name: 'domain', kind: 'select', options: DOMAINS },
    { name: 'ageGroup', kind: 'select', options: AGE_GROUPS },
    { name: 'difficulty', kind: 'select', options: DIFFICULTIES },
    { name: 'estimatedMinutes', kind: 'number' },
    { name: 'kitSlug', kind: 'text', optional: true },
    { name: 'outputImageUrl', kind: 'text', optional: true },
    { name: 'outputImageAlt', kind: 'text', optional: true },
    { name: 'translations', kind: 'json' },
    { name: 'characters', kind: 'json', list: true },
    { name: 'devices', kind: 'json', list: true },
    { name: 'practice', kind: 'json' },
  ],
  experiments: [
    ...COMMON_HEAD,
    { name: 'phenomenon', kind: 'textarea' },
    { name: 'coverImageAlt', kind: 'text' },
    { name: 'topic', kind: 'select', options: TOPICS },
    { name: 'ageGroup', kind: 'select', options: AGE_GROUPS },
    { name: 'difficulty', kind: 'select', options: DIFFICULTIES },
    { name: 'estimatedMinutes', kind: 'number' },
    { name: 'needsAdult', kind: 'checkbox' },
    { name: 'translations', kind: 'json' },
    { name: 'materials', kind: 'json', list: true },
    { name: 'steps', kind: 'json', list: true },
    { name: 'safety', kind: 'json', list: true },
    { name: 'practice', kind: 'json' },
  ],
}

/** The inputs' values, by field name. */
export type Draft = Record<string, string | boolean>

/** A new record's starting values: the stored defaults, with the text left for the admin to write. */
const EMPTY: Record<AdminKind, Record<string, unknown>> = {
  'case-studies': {
    status: 'draft', sortOrder: 0, domain: 'smart_home', ageGroup: 'primary', difficulty: 1,
    translations: {}, characters: [], devices: [], practice: { start: [], goal: [] },
  },
  experiments: {
    status: 'draft', sortOrder: 0, topic: 'acid_base', ageGroup: 'primary', difficulty: 1, needsAdult: false,
    translations: {}, materials: [], steps: [], safety: [], practice: { items: [], start: [], goal: [], reactions: [] },
  },
}

function draftOf(kind: AdminKind, values: Record<string, unknown>): Draft {
  return Object.fromEntries(
    FIELDS[kind].map((f) => {
      const value = values[f.name]
      if (f.kind === 'checkbox') return [f.name, value === true]
      if (f.kind === 'json') return [f.name, JSON.stringify(value ?? (f.list ? [] : {}), null, 2)]
      return [f.name, value === null || value === undefined ? '' : String(value)]
    }),
  )
}

export const emptyDraft = (kind: AdminKind): Draft => draftOf(kind, EMPTY[kind])

export const recordDraft = <K extends AdminKind>(kind: K, record: AdminRecord<K>): Draft =>
  draftOf(kind, record as unknown as Record<string, unknown>)

export type DraftResult<K extends AdminKind> =
  | { ok: true; input: AdminInput<K> }
  | { ok: false; field: string; error: MessageKey }

/** The request body for a draft; a field that can't be read (a number, JSON) is named with the problem. */
export function draftInput<K extends AdminKind>(kind: K, draft: Draft): DraftResult<K> {
  const input: Record<string, unknown> = {}
  for (const f of FIELDS[kind]) {
    const value = draft[f.name]
    if (f.kind === 'checkbox') {
      input[f.name] = value === true
      continue
    }
    const text = typeof value === 'string' ? value : ''
    if (f.kind === 'json') {
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        return { ok: false, field: f.name, error: 'admin.error.json' }
      }
      const isList = Array.isArray(parsed)
      const isObject = typeof parsed === 'object' && parsed !== null && !isList
      if (f.list ? !isList : !isObject) {
        return { ok: false, field: f.name, error: f.list ? 'admin.error.jsonList' : 'admin.error.jsonObject' }
      }
      input[f.name] = parsed
    } else if (f.kind === 'number' || f.name === 'difficulty') {
      const n = Number(text)
      if (text.trim() === '' || !Number.isInteger(n)) return { ok: false, field: f.name, error: 'admin.error.number' }
      input[f.name] = n
    } else {
      input[f.name] = f.optional && text.trim() === '' ? null : text
    }
  }
  return { ok: true, input: input as AdminInput<K> }
}

/** The message key of a field's label (`admin.field.<name>`); adminForm.test.ts checks each one exists. */
export const fieldLabel = (name: string) => `admin.field.${name}` as MessageKey
