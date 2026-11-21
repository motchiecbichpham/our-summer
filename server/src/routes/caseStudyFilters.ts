import { type AgeGroup, type CaseStudyFilters, type ContentLang } from '../types/caseStudy.js'

export const MAX_QUERY_LENGTH = 100
export const MAX_DEVICE_FILTERS = 20

const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
const DIFFICULTIES = ['1', '2', '3'] as const
const LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']
const SLUG = /^[a-z0-9-]+$/

export const LANG_ERROR = `lang must be one of ${LANGS.join(', ')}`

/** Reads the `lang` query value. Missing means English; anything unknown is null. */
export function parseLang(value: unknown): ContentLang | null {
  if (value === undefined) return 'en'
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value)
    ? (value as ContentLang)
    : null
}

export type FiltersResult = { ok: true; filters: CaseStudyFilters } | { ok: false; error: string }

/** Splits "a,b,,a" into ["a", "b"]. Returns null when the value is not a single string (e.g. a repeated param). */
function readList(value: unknown): string[] | null {
  if (value === undefined) return []
  if (typeof value !== 'string') return null
  const parts = value.split(',').map((v) => v.trim()).filter(Boolean)
  return [...new Set(parts)]
}

/** Validates `q`, `age`, `difficulty`, `device` and `lang` from a request query. */
export function parseCaseStudyFilters(query: Record<string, unknown>): FiltersResult {
  let q: string | null = null
  if (query.q !== undefined) {
    if (typeof query.q !== 'string') return { ok: false, error: 'q must be a single string' }
    const trimmed = query.q.trim()
    if (trimmed.length > MAX_QUERY_LENGTH) {
      return { ok: false, error: `q must be at most ${MAX_QUERY_LENGTH} characters` }
    }
    q = trimmed || null
  }

  const ages = readList(query.age)
  if (ages === null || !ages.every((a) => (AGE_GROUPS as readonly string[]).includes(a))) {
    return { ok: false, error: `age must be a comma-separated list of ${AGE_GROUPS.join(', ')}` }
  }

  const difficulties = readList(query.difficulty)
  if (difficulties === null || !difficulties.every((d) => (DIFFICULTIES as readonly string[]).includes(d))) {
    return { ok: false, error: 'difficulty must be a comma-separated list of 1, 2, 3' }
  }

  const devices = readList(query.device)
  if (devices === null || devices.length > MAX_DEVICE_FILTERS || !devices.every((d) => SLUG.test(d))) {
    return {
      ok: false,
      error: `device must be up to ${MAX_DEVICE_FILTERS} comma-separated slugs (a-z, 0-9, -)`,
    }
  }

  const lang = parseLang(query.lang)
  if (lang === null) return { ok: false, error: LANG_ERROR }

  return {
    ok: true,
    filters: {
      q,
      ages: ages as AgeGroup[],
      difficulties: difficulties.map(Number).sort(),
      devices,
      lang,
    },
  }
}
