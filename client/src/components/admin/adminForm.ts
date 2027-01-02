// The admin editor's form model: a structured draft of a case study or an experiment, and the conversion between it
// and the admin API's stored shape (docs/data-model/). Every text that has FR and VI is held as { en, fr, vi };
// English goes in the record, FR and VI in its `translations`. Only the practice set-up is still JSON.
import { type AdminInput, type AdminKind, type AdminRecord } from '../../api/admin'
import {
  type AdminCaseStudy,
  type AdminExperiment,
  type AdminTranslations,
  type JsonObject,
  type MaterialUnit,
} from '../../api/types'
import { type MessageKey } from '../../i18n'

export const EDIT_LANGS = ['en', 'fr', 'vi'] as const
export type EditLang = (typeof EDIT_LANGS)[number]
export type Texts = Record<EditLang, string>

export const noTexts = (): Texts => ({ en: '', fr: '', vi: '' })

/** One field's text in each language: English from the record, FR and VI from its translations. */
const textsOf = (en: string | null | undefined, translations: AdminTranslations | undefined, column: string): Texts => ({
  en: en ?? '',
  fr: translations?.fr?.[column] ?? '',
  vi: translations?.vi?.[column] ?? '',
})

/** The FR and VI texts of `fields` (column name → texts), empty ones left out. */
function translationsOf(fields: Record<string, Texts>): AdminTranslations {
  const out: AdminTranslations = {}
  for (const lang of ['fr', 'vi'] as const) {
    const kept = Object.fromEntries(
      Object.entries(fields)
        .map(([column, texts]) => [column, texts[lang].trim()] as const)
        .filter(([, text]) => text !== ''),
    )
    if (Object.keys(kept).length > 0) out[lang] = kept
  }
  return out
}

const withTranslations = <T extends object>(item: T, fields: Record<string, Texts>) => {
  const translations = translationsOf(fields)
  return Object.keys(translations).length > 0 ? { ...item, translations } : item
}

const orNull = (text: string) => (text.trim() === '' ? null : text.trim())

let nextKey = 0
/** A key for a list row, so React keeps each row's inputs when rows move. */
export const rowKey = () => `row-${++nextKey}`

export const SELECTS = {
  status: [
    { value: 'draft', label: 'admin.status.draft' },
    { value: 'published', label: 'admin.status.published' },
  ],
  ageGroup: [
    { value: 'primary', label: 'ageGroup.primary' },
    { value: 'secondary', label: 'ageGroup.secondary' },
    { value: 'high_school', label: 'ageGroup.high_school' },
  ],
  difficulty: [
    { value: '1', label: 'difficulty.1' },
    { value: '2', label: 'difficulty.2' },
    { value: '3', label: 'difficulty.3' },
  ],
  domain: [
    { value: 'smart_home', label: 'domain.smart_home' },
    { value: 'smart_city', label: 'domain.smart_city' },
    { value: 'smart_farm', label: 'domain.smart_farm' },
    { value: 'health', label: 'domain.health' },
    { value: 'environment', label: 'domain.environment' },
  ],
  topic: [
    { value: 'acid_base', label: 'topic.acid_base' },
    { value: 'gases', label: 'topic.gases' },
    { value: 'colour_change', label: 'topic.colour_change' },
    { value: 'mixtures', label: 'topic.mixtures' },
    { value: 'crystals', label: 'topic.crystals' },
    { value: 'redox', label: 'topic.redox' },
  ],
} as const satisfies Record<string, readonly { value: string; label: MessageKey }[]>

export type MaterialRow = { key: string; material: string; quantity: string; unit: MaterialUnit | ''; amount: Texts }
export type DeviceRow = { key: string; device: string; quantity: string; purpose: Texts }
export type TextRow = { key: string; text: Texts }
export type CharacterRow = { key: string; name: Texts; role: Texts; description: Texts; avatarUrl: string | null }

type CommonDraft = {
  status: 'draft' | 'published'
  name: Texts
  shortDescription: Texts
  coverImageAlt: Texts
  ageGroup: string
  difficulty: string
  estimatedMinutes: string
  /** The practice set-up, as JSON text. */
  practice: string
}

export type CaseDraft = CommonDraft & {
  kind: 'case-studies'
  storySetting: Texts
  storyProblem: Texts
  storyStakes: Texts
  realWorldNote: Texts
  mission: Texts
  locationName: Texts
  outputImageAlt: Texts
  countryCode: string
  domain: string
  kitSlug: string
  outputImageUrl: string
  characters: CharacterRow[]
  devices: DeviceRow[]
}

export type ExperimentDraft = CommonDraft & {
  kind: 'experiments'
  phenomenon: Texts
  topic: string
  needsAdult: boolean
  materials: MaterialRow[]
  steps: TextRow[]
  safety: TextRow[]
}

export type Draft = CaseDraft | ExperimentDraft
export type DraftOf<K extends AdminKind> = K extends 'case-studies' ? CaseDraft : ExperimentDraft

/** The translated text fields at the top of each kind: draft key → stored column. */
export const TOP_TEXTS = {
  'case-studies': {
    name: 'name',
    shortDescription: 'short_description',
    storySetting: 'story_setting',
    storyProblem: 'story_problem',
    storyStakes: 'story_stakes',
    realWorldNote: 'real_world_note',
    mission: 'mission',
    locationName: 'location_name',
    coverImageAlt: 'cover_image_alt',
    outputImageAlt: 'output_image_alt',
  },
  experiments: {
    name: 'name',
    shortDescription: 'short_description',
    phenomenon: 'phenomenon',
    coverImageAlt: 'cover_image_alt',
  },
} as const

const json = (value: unknown) => JSON.stringify(value, null, 2)

export const textRow = (text: Texts = noTexts()): TextRow => ({ key: rowKey(), text })

export function caseDraft(record: AdminCaseStudy): CaseDraft {
  const tr = record.translations
  return {
    kind: 'case-studies',
    status: record.status,
    name: textsOf(record.name, tr, 'name'),
    shortDescription: textsOf(record.shortDescription, tr, 'short_description'),
    storySetting: textsOf(record.storySetting, tr, 'story_setting'),
    storyProblem: textsOf(record.storyProblem, tr, 'story_problem'),
    storyStakes: textsOf(record.storyStakes, tr, 'story_stakes'),
    realWorldNote: textsOf(record.realWorldNote, tr, 'real_world_note'),
    mission: textsOf(record.mission, tr, 'mission'),
    locationName: textsOf(record.locationName, tr, 'location_name'),
    coverImageAlt: textsOf(record.coverImageAlt, tr, 'cover_image_alt'),
    outputImageAlt: textsOf(record.outputImageAlt, tr, 'output_image_alt'),
    countryCode: record.countryCode,
    domain: record.domain,
    ageGroup: record.ageGroup,
    difficulty: String(record.difficulty),
    estimatedMinutes: String(record.estimatedMinutes),
    kitSlug: record.kitSlug ?? '',
    outputImageUrl: record.outputImageUrl ?? '',
    characters: record.characters.map((c) => ({
      key: rowKey(),
      name: textsOf(c.name, c.translations, 'name'),
      role: textsOf(c.role, c.translations, 'role'),
      description: textsOf(c.description, c.translations, 'description'),
      avatarUrl: c.avatar_url,
    })),
    devices: record.devices.map((d) => ({
      key: rowKey(),
      device: d.device,
      quantity: String(d.quantity),
      purpose: textsOf(d.purpose, d.translations, 'purpose'),
    })),
    practice: json(record.practice),
  }
}

export function experimentDraft(record: AdminExperiment): ExperimentDraft {
  const tr = record.translations
  const rows = (items: AdminExperiment['steps']) => items.map((s) => textRow(textsOf(s.text, s.translations, 'text')))
  return {
    kind: 'experiments',
    status: record.status,
    name: textsOf(record.name, tr, 'name'),
    shortDescription: textsOf(record.shortDescription, tr, 'short_description'),
    phenomenon: textsOf(record.phenomenon, tr, 'phenomenon'),
    coverImageAlt: textsOf(record.coverImageAlt, tr, 'cover_image_alt'),
    topic: record.topic,
    ageGroup: record.ageGroup,
    difficulty: String(record.difficulty),
    estimatedMinutes: String(record.estimatedMinutes),
    needsAdult: record.needsAdult,
    materials: record.materials.map((m) => ({
      key: rowKey(),
      material: m.material,
      quantity: m.quantity === null ? '' : String(m.quantity),
      unit: m.unit ?? '',
      amount: textsOf(m.amount, m.translations, 'amount'),
    })),
    steps: rows(record.steps),
    safety: rows(record.safety),
    practice: json(record.practice),
  }
}

export const recordDraft = <K extends AdminKind>(kind: K, record: AdminRecord<K>): DraftOf<K> =>
  (kind === 'case-studies'
    ? caseDraft(record as AdminCaseStudy)
    : experimentDraft(record as AdminExperiment)) as DraftOf<K>

const COMMON_EMPTY = {
  status: 'draft' as const,
  name: noTexts(),
  shortDescription: noTexts(),
  coverImageAlt: noTexts(),
  ageGroup: 'primary',
  difficulty: '1',
  estimatedMinutes: '',
}

/** A new record's starting values: the stored defaults, with the text left for the admin to write. */
export function emptyDraft<K extends AdminKind>(kind: K): DraftOf<K> {
  if (kind === 'case-studies') {
    const draft: CaseDraft = {
      ...COMMON_EMPTY,
      kind: 'case-studies',
      storySetting: noTexts(),
      storyProblem: noTexts(),
      storyStakes: noTexts(),
      realWorldNote: noTexts(),
      mission: noTexts(),
      locationName: noTexts(),
      outputImageAlt: noTexts(),
      countryCode: '',
      domain: 'smart_home',
      kitSlug: '',
      outputImageUrl: '',
      characters: [],
      devices: [],
      practice: json({ start: [], goal: [] }),
    }
    return draft as DraftOf<K>
  }
  const draft: ExperimentDraft = {
    ...COMMON_EMPTY,
    kind: 'experiments',
    phenomenon: noTexts(),
    topic: 'acid_base',
    needsAdult: false,
    materials: [],
    steps: [textRow()],
    safety: [],
    practice: json({ items: [], start: [], goal: [], reactions: [] }),
  }
  return draft as DraftOf<K>
}

export type DraftError = { field: string; error: MessageKey }
export type DraftResult<K extends AdminKind> = { ok: true; input: AdminInput<K> } | ({ ok: false } & DraftError)

class DraftProblem extends Error {
  readonly problem: DraftError
  constructor(problem: DraftError) {
    super(problem.field)
    this.problem = problem
  }
}

/** The FR and VI of a kind's top-level texts, by stored column. */
const topTranslations = (top: Record<string, string>, draft: object) =>
  translationsOf(
    Object.fromEntries(Object.entries(top).map(([key, column]) => [column, (draft as Record<string, Texts>)[key]])),
  )

const wholeNumber = (field: string, text: string): number => {
  const n = Number(text)
  if (text.trim() === '' || !Number.isInteger(n)) throw new DraftProblem({ field, error: 'admin.error.number' })
  return n
}

const practiceOf = (text: string): JsonObject => {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new DraftProblem({ field: 'practice', error: 'admin.error.json' })
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new DraftProblem({ field: 'practice', error: 'admin.error.jsonObject' })
  }
  return parsed as JsonObject
}

function caseInput(d: CaseDraft): AdminInput<'case-studies'> {
  const top = TOP_TEXTS['case-studies']
  return {
    status: d.status,
    name: d.name.en,
    shortDescription: d.shortDescription.en,
    storySetting: d.storySetting.en,
    storyProblem: d.storyProblem.en,
    storyStakes: d.storyStakes.en,
    realWorldNote: orNull(d.realWorldNote.en),
    mission: d.mission.en,
    coverImageAlt: d.coverImageAlt.en,
    locationName: d.locationName.en,
    countryCode: d.countryCode.trim(),
    domain: d.domain as AdminCaseStudy['domain'],
    ageGroup: d.ageGroup as AdminCaseStudy['ageGroup'],
    difficulty: wholeNumber('difficulty', d.difficulty),
    estimatedMinutes: wholeNumber('estimatedMinutes', d.estimatedMinutes),
    kitSlug: orNull(d.kitSlug),
    outputImageUrl: orNull(d.outputImageUrl),
    outputImageAlt: orNull(d.outputImageAlt.en),
    translations: topTranslations(top, d),
    characters: d.characters.map((c) =>
      withTranslations(
        { name: c.name.en, role: c.role.en, description: orNull(c.description.en), avatar_url: c.avatarUrl },
        { name: c.name, role: c.role, description: c.description },
      ),
    ),
    devices: d.devices.map((row, i) =>
      withTranslations(
        { device: row.device, quantity: wholeNumber(`devices[${i}].quantity`, row.quantity), purpose: orNull(row.purpose.en) },
        { purpose: row.purpose },
      ),
    ),
    practice: practiceOf(d.practice),
  }
}

function experimentInput(d: ExperimentDraft): AdminInput<'experiments'> {
  const top = TOP_TEXTS.experiments
  const items = (rows: TextRow[]) => rows.map((r) => withTranslations({ text: r.text.en }, { text: r.text }))
  return {
    status: d.status,
    name: d.name.en,
    shortDescription: d.shortDescription.en,
    phenomenon: d.phenomenon.en,
    coverImageAlt: d.coverImageAlt.en,
    topic: d.topic as AdminExperiment['topic'],
    ageGroup: d.ageGroup as AdminExperiment['ageGroup'],
    difficulty: wholeNumber('difficulty', d.difficulty),
    estimatedMinutes: wholeNumber('estimatedMinutes', d.estimatedMinutes),
    needsAdult: d.needsAdult,
    translations: topTranslations(top, d),
    materials: d.materials.map((m, i) => {
      const text = m.quantity.trim().replace(',', '.')
      const quantity = text === '' ? null : Number(text)
      if (quantity !== null && !(quantity > 0)) {
        throw new DraftProblem({ field: `materials[${i}].quantity`, error: 'admin.error.quantity' })
      }
      if ((quantity === null) !== (m.unit === '')) {
        throw new DraftProblem({ field: `materials[${i}].quantity`, error: 'admin.error.quantityUnit' })
      }
      return withTranslations(
        { material: m.material, quantity, unit: m.unit === '' ? null : m.unit, amount: orNull(m.amount.en) },
        { amount: m.amount },
      )
    }),
    steps: items(d.steps),
    safety: items(d.safety),
    practice: practiceOf(d.practice),
  }
}

/** The request body for a draft; a field that can't be read (a number, a quantity, the practice JSON) is named. */
export function draftInput<D extends Draft>(draft: D): DraftResult<D['kind']> {
  try {
    const input = draft.kind === 'case-studies' ? caseInput(draft) : experimentInput(draft)
    return { ok: true, input: input as AdminInput<D['kind']> }
  } catch (err) {
    if (err instanceof DraftProblem) return { ok: false, ...err.problem }
    throw err
  }
}
