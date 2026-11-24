// Request bodies of /api/admin: every field typed and in range before anything reaches the database.
import { LIMITS, type LimitKey } from '../content/limits.js'
import {
  type AdminCaseStudyInput,
  type AdminCoverImageType,
  type AdminCoverUpload,
  type AdminExperimentInput,
  type JsonObject,
  type JsonValue,
} from '../types/admin.js'
import { SLUG } from './params.js'

export type AdminInputResult<T> = { ok: true; value: T } | { ok: false; field: string; error: string }

const STATUSES = ['draft', 'published'] as const
const AGE_GROUPS = ['primary', 'secondary', 'high_school'] as const
const DOMAINS = ['smart_home', 'smart_city', 'smart_farm', 'health', 'environment'] as const
const TOPICS = ['acid_base', 'gases', 'colour_change', 'mixtures', 'crystals'] as const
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

/** Reads one field of the body; each reader throws an InputError naming the field. */
function reader(body: Record<string, unknown>) {
  const fail = (field: string, message: string): never => {
    throw new InputError(field, `${field} ${message}`)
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
  const list = (field: string): JsonValue[] => {
    const value = body[field]
    if (!Array.isArray(value)) return fail(field, 'must be a list')
    if (!value.every(isObject)) return fail(field, 'must be a list of objects')
    return value as JsonValue[]
  }
  const slug = (): string => {
    const value = body.slug
    return typeof value === 'string' && value.length <= 80 && SLUG.test(value)
      ? value
      : fail('slug', 'must be lowercase words joined by hyphens (at most 80 characters)')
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
  return { text, optionalText, int, oneOf, bool, object, list, slug, cover }
}

function parse<T>(body: unknown, read: (r: ReturnType<typeof reader>) => T): AdminInputResult<T> {
  if (!isObject(body)) return { ok: false, field: 'body', error: 'Expected a JSON object' }
  try {
    return { ok: true, value: read(reader(body)) }
  } catch (err) {
    if (err instanceof InputError) return { ok: false, field: err.field, error: err.message }
    throw err
  }
}

const SORT_MAX = 1_000_000
const MINUTES_MAX = 600

export const parseCaseStudyInput = (body: unknown): AdminInputResult<AdminCaseStudyInput> =>
  parse(body, (r) => {
    const value: AdminCaseStudyInput = {
      slug: r.slug(),
      status: r.oneOf('status', STATUSES),
      sortOrder: r.int('sortOrder', 0, SORT_MAX),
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
      translations: r.object('translations'),
      characters: r.list('characters'),
      devices: r.list('devices'),
      practice: r.object('practice', ['start', 'goal']),
    }
    if (!/^[A-Z]{2}$/.test(value.countryCode)) throw new InputError('countryCode', 'countryCode must be 2 letters')
    const cover = r.cover()
    return cover === undefined ? value : { ...value, cover }
  })

export const parseExperimentInput = (body: unknown): AdminInputResult<AdminExperimentInput> =>
  parse(body, (r) => {
    const value: AdminExperimentInput = {
      slug: r.slug(),
      status: r.oneOf('status', STATUSES),
      sortOrder: r.int('sortOrder', 0, SORT_MAX),
      name: r.text('name', 'experiment.name'),
      shortDescription: r.text('shortDescription', 'experiment.short_description'),
      phenomenon: r.text('phenomenon', 'experiment.phenomenon'),
      coverImageAlt: r.text('coverImageAlt', [1, 200]),
      topic: r.oneOf('topic', TOPICS),
      ageGroup: r.oneOf('ageGroup', AGE_GROUPS),
      difficulty: r.int('difficulty', 1, 3),
      estimatedMinutes: r.int('estimatedMinutes', 1, MINUTES_MAX),
      needsAdult: r.bool('needsAdult'),
      translations: r.object('translations'),
      materials: r.list('materials'),
      steps: r.list('steps'),
      safety: r.list('safety'),
      practice: r.object('practice', ['items', 'start', 'goal', 'reactions']),
    }
    const cover = r.cover()
    return cover === undefined ? value : { ...value, cover }
  })
