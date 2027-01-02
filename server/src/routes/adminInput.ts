// Request bodies of /api/admin: every field typed and in range before anything reaches the database.
import { LIMITS, type LimitKey } from '../content/limits.js'
import {
  CASE_TRANSLATED_FIELDS,
  CHARACTER_FIELDS,
  DEVICE_LINK_FIELDS,
  EXPERIMENT_TRANSLATED_FIELDS,
  MATERIAL_LINK_FIELDS,
  TEXT_ITEM_FIELDS,
  TRANSLATION_LANGS,
} from '../content/shapes.js'
import { MATERIAL_QUANTITY_MAX } from '../content/validate.js'
import {
  type AdminCaseStudyInput,
  type AdminCharacter,
  type AdminCoverImageType,
  type AdminCoverUpload,
  type AdminDeviceLink,
  type AdminExperimentInput,
  type AdminMaterialLink,
  type AdminTextItem,
  type AdminTranslations,
  type JsonObject,
} from '../types/admin.js'
import { MATERIAL_UNITS } from '../types/experiment.js'
import { SLUG } from './shared/params.js'

export type AdminInputResult<T> = { ok: true; value: T } | { ok: false; field: string; error: string }

const STATUSES = ['draft', 'published'] as const
const AGE_GROUPS = ['primary', 'secondary', 'high_school'] as const
const DOMAINS = ['smart_home', 'smart_city', 'smart_farm', 'health', 'environment'] as const
const TOPICS = ['acid_base', 'gases', 'colour_change', 'mixtures', 'crystals', 'redox'] as const
const COVER_TYPES: readonly AdminCoverImageType[] = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
/** The database's cover limit (cover_image_check). */
export const COVER_MAX_BYTES = 2 * 1024 * 1024
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/

class InputError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Reads one field of the body (or of a list item, its fields named after `prefix`); throws an InputError naming it. */
function reader(body: Record<string, unknown>, prefix = '') {
  const fail = (field: string, message: string): never => {
    throw new InputError(`${prefix}${field}`, `${prefix}${field} ${message}`)
  }
  const text = (field: string, limit: LimitKey | readonly [number, number]): string => {
    const value = body[field]
    if (typeof value !== 'string') return fail(field, 'must be a string')
    const [min, max] = typeof limit === 'string' ? LIMITS[limit] : limit
    const trimmed = value.trim()
    if (trimmed.length < min || trimmed.length > max) {
      return fail(field, max === Infinity ? `must be at least ${min} characters` : `must be ${min} to ${max} characters`)
    }
    return trimmed
  }
  const optionalText = (field: string, limit: LimitKey | readonly [number, number]): string | null => {
    const value = body[field]
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return null
    return text(field, limit)
  }
  const int = (field: string, min: number, max: number): number => {
    const value = body[field]
    if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
      return fail(field, `must be a whole number from ${min} to ${max}`)
    }
    return value
  }
  const oneOf = <T extends string>(field: string, values: readonly T[]): T => {
    const value = body[field]
    return typeof value === 'string' && (values as readonly string[]).includes(value)
      ? (value as T)
      : fail(field, `must be one of ${values.join(', ')}`)
  }
  const bool = (field: string): boolean => {
    const value = body[field]
    return typeof value === 'boolean' ? value : fail(field, 'must be true or false')
  }
  const object = (field: string, arrays: readonly string[] = []): JsonObject => {
    const value = body[field]
    if (!isObject(value)) return fail(field, 'must be an object')
    for (const key of arrays) {
      if (!Array.isArray(value[key])) fail(`${field}.${key}`, 'must be a list')
    }
    return value as JsonObject
  }
  const number = (field: string, min: number, max: number): number => {
    const value = body[field]
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= min || value > max) {
      return fail(field, `must be a number more than ${min} and at most ${max}`)
    }
    return value
  }
  const slugIn = (field: string): string => {
    const value = body[field]
    return typeof value === 'string' && value.length <= 80 && SLUG.test(value) ? value : fail(field, 'must be a slug')
  }
  /** FR and VI text of the listed fields; empty texts are left out, and so is a language with none. */
  const translations = (field: string, fields: readonly string[]): AdminTranslations | undefined => {
    const value = body[field]
    if (value === undefined || value === null) return undefined
    if (!isObject(value)) return fail(field, 'must be an object')
    const out: AdminTranslations = {}
    for (const [lang, texts] of Object.entries(value)) {
      if (!(TRANSLATION_LANGS as readonly string[]).includes(lang)) fail(`${field}.${lang}`, 'is not a translation language')
      if (!isObject(texts)) return fail(`${field}.${lang}`, 'must be an object')
      const kept: Record<string, string> = {}
      for (const [name, text] of Object.entries(texts)) {
        if (!fields.includes(name)) fail(`${field}.${lang}.${name}`, 'is not a translated field')
        if (typeof text !== 'string') fail(`${field}.${lang}.${name}`, 'must be a string')
        if ((text as string).trim() !== '') kept[name] = (text as string).trim()
      }
      if (Object.keys(kept).length > 0) out[lang as 'fr' | 'vi'] = kept
    }
    return Object.keys(out).length > 0 ? out : undefined
  }
  /** A quantity and its unit, both or neither. */
  const optionalUnit = () => {
    const missing = (v: unknown) => v === null || v === undefined
    if (missing(body.quantity) && missing(body.unit)) return null
    if (missing(body.quantity) || missing(body.unit)) return fail('quantity', 'needs a unit, and a unit needs a quantity')
    return { quantity: number('quantity', 0, MATERIAL_QUANTITY_MAX), unit: oneOf('unit', MATERIAL_UNITS) }
  }
  /** A list of objects, each read by `item` given the entry and the prefix naming its fields. */
  const list = <T>(field: string, item: (entry: Record<string, unknown>, prefix: string) => T): T[] => {
    const value = body[field]
    if (!Array.isArray(value)) return fail(field, 'must be a list')
    return value.map((entry, i) => {
      if (!isObject(entry)) return fail(`${field}[${i}]`, 'must be an object')
      return item(entry, `${prefix}${field}[${i}].`)
    })
  }
  const cover = (): AdminCoverUpload | null | undefined => {
    const value = body.cover
    if (value === undefined || value === null) return value
    if (!isObject(value)) return fail('cover', 'must be an object or null')
    const type = value.type
    if (typeof type !== 'string' || !(COVER_TYPES as readonly string[]).includes(type)) {
      return fail('cover', `type must be one of ${COVER_TYPES.join(', ')}`)
    }
    const data = value.data
    if (typeof data !== 'string' || !BASE64.test(data)) return fail('cover', 'data must be base64')
    const bytes = Math.floor((data.length * 3) / 4) - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0)
    if (bytes > COVER_MAX_BYTES) return fail('cover', `must be at most ${COVER_MAX_BYTES / 1024 / 1024} MB`)
    return { type: type as AdminCoverImageType, data }
  }
  return { text, optionalText, int, number, optionalUnit, oneOf, bool, object, slugIn, translations, list, cover }
}

type Reader = ReturnType<typeof reader>

/** A list item's reader: `read` gets a reader on the item's own fields. */
const item =
  <T>(read: (r: Reader) => T) =>
  (entry: Record<string, unknown>, prefix: string): T =>
    read(reader(entry, prefix))

/** Leaves `translations` out when there are none, as the stored shape does. */
const withTranslations = <T extends object>(item: T, translations: AdminTranslations | undefined) =>
  translations ? { ...item, translations } : item

const character = item((r): AdminCharacter =>
  withTranslations(
    {
      name: r.text('name', 'character.name'),
      role: r.text('role', 'character.role'),
      description: r.optionalText('description', 'character.description'),
      avatar_url: r.optionalText('avatar_url', [1, 500]),
    },
    r.translations('translations', CHARACTER_FIELDS),
  ),
)

const deviceLink = item((r): AdminDeviceLink =>
  withTranslations(
    {
      device: r.slugIn('device'),
      quantity: r.int('quantity', 1, 100),
      purpose: r.optionalText('purpose', 'device_link.purpose'),
    },
    r.translations('translations', DEVICE_LINK_FIELDS),
  ),
)

const materialLink = item((r): AdminMaterialLink => {
  const counted = r.optionalUnit()
  return withTranslations(
    {
      material: r.slugIn('material'),
      quantity: counted?.quantity ?? null,
      unit: counted?.unit ?? null,
      amount: r.optionalText('amount', 'material_link.amount'),
    },
    r.translations('translations', MATERIAL_LINK_FIELDS),
  )
})

const textItem = (limit: LimitKey) =>
  item((r): AdminTextItem => withTranslations({ text: r.text('text', limit) }, r.translations('translations', TEXT_ITEM_FIELDS)))

function parse<T>(body: unknown, read: (r: ReturnType<typeof reader>) => T): AdminInputResult<T> {
  if (!isObject(body)) return { ok: false, field: 'body', error: 'Expected a JSON object' }
  try {
    return { ok: true, value: read(reader(body)) }
  } catch (err) {
    if (err instanceof InputError) return { ok: false, field: err.field, error: err.message }
    throw err
  }
}

const MINUTES_MAX = 600

export const parseCaseStudyInput = (body: unknown): AdminInputResult<AdminCaseStudyInput> =>
  parse(body, (r) => {
    const value: AdminCaseStudyInput = {
      status: r.oneOf('status', STATUSES),
      name: r.text('name', 'case_study.name'),
      shortDescription: r.text('shortDescription', 'case_study.short_description'),
      storySetting: r.text('storySetting', 'case_study.story_setting'),
      storyProblem: r.text('storyProblem', 'case_study.story_problem'),
      storyStakes: r.text('storyStakes', 'case_study.story_stakes'),
      realWorldNote: r.optionalText('realWorldNote', 'case_study.real_world_note'),
      mission: r.text('mission', 'case_study.mission'),
      coverImageAlt: r.text('coverImageAlt', [1, 200]),
      locationName: r.text('locationName', [1, 120]),
      countryCode: r.text('countryCode', [2, 2]).toUpperCase(),
      domain: r.oneOf('domain', DOMAINS),
      ageGroup: r.oneOf('ageGroup', AGE_GROUPS),
      difficulty: r.int('difficulty', 1, 3),
      estimatedMinutes: r.int('estimatedMinutes', 1, MINUTES_MAX),
      kitSlug: r.optionalText('kitSlug', [1, 80]),
      outputImageUrl: r.optionalText('outputImageUrl', [1, 500]),
      outputImageAlt: r.optionalText('outputImageAlt', 'case_study.output_image_alt'),
      translations: r.translations('translations', CASE_TRANSLATED_FIELDS) ?? {},
      characters: r.list('characters', character),
      devices: r.list('devices', deviceLink),
      practice: r.object('practice', ['start', 'goal']),
    }
    if (!/^[A-Z]{2}$/.test(value.countryCode)) throw new InputError('countryCode', 'countryCode must be 2 letters')
    const cover = r.cover()
    return cover === undefined ? value : { ...value, cover }
  })

export const parseExperimentInput = (body: unknown): AdminInputResult<AdminExperimentInput> =>
  parse(body, (r) => {
    const value: AdminExperimentInput = {
      status: r.oneOf('status', STATUSES),
      name: r.text('name', 'experiment.name'),
      shortDescription: r.text('shortDescription', 'experiment.short_description'),
      phenomenon: r.text('phenomenon', 'experiment.phenomenon'),
      coverImageAlt: r.text('coverImageAlt', [1, 200]),
      topic: r.oneOf('topic', TOPICS),
      ageGroup: r.oneOf('ageGroup', AGE_GROUPS),
      difficulty: r.int('difficulty', 1, 3),
      estimatedMinutes: r.int('estimatedMinutes', 1, MINUTES_MAX),
      needsAdult: r.bool('needsAdult'),
      translations: r.translations('translations', EXPERIMENT_TRANSLATED_FIELDS) ?? {},
      materials: r.list('materials', materialLink),
      steps: r.list('steps', textItem('step.text')),
      safety: r.list('safety', textItem('safety.text')),
      practice: r.object('practice', ['items', 'start', 'goal', 'reactions']),
    }
    const cover = r.cover()
    return cover === undefined ? value : { ...value, cover }
  })
