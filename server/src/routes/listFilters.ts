import { type AgeGroup, type ContentLang } from '../types/caseStudy.js'

export const MAX_QUERY_LENGTH = 100
export const MAX_SLUG_FILTERS = 20

const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
const DIFFICULTIES = ['1', '2', '3'] as const
const LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']
const SLUG = /^[a-z0-9-]+$/

export const LANG_ERROR = `lang must be one of ${LANGS.join(', ')}`

export function parseLang(value: unknown): ContentLang | null {
  if (value === undefined) return 'en'
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value)
    ? (value as ContentLang)
    : null
}

export type CommonListFilters = {
  q: string | null
  ages: AgeGroup[]
  difficulties: number[]
  slugs: string[]
  lang: ContentLang
}

export type CommonFiltersResult = { ok: true; filters: CommonListFilters } | { ok: false; error: string }

function readList(value: unknown): string[] | null {
  if (value === undefined) return []
  if (typeof value !== 'string') return null
  const parts = value.split(',').map((v) => v.trim()).filter(Boolean)
  return [...new Set(parts)]
}

export function parseListFilters(query: Record<string, unknown>, slugParam: string): CommonFiltersResult {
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

  const slugs = readList(query[slugParam])
  if (slugs === null || slugs.length > MAX_SLUG_FILTERS || !slugs.every((d) => SLUG.test(d))) {
    return {
      ok: false,
      error: `${slugParam} must be up to ${MAX_SLUG_FILTERS} comma-separated slugs (a-z, 0-9, -)`,
    }
  }

  const lang = parseLang(query.lang)
  if (lang === null) return { ok: false, error: LANG_ERROR }

  return {
    ok: true,
    filters: { q, ages: ages as AgeGroup[], difficulties: difficulties.map(Number).sort(), slugs, lang },
  }
}
