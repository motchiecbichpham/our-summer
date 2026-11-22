import { type CaseStudyFilters } from '../types/caseStudy.js'
import { parseListFilters } from './listFilters.js'

export { LANG_ERROR, MAX_QUERY_LENGTH, parseLang } from './listFilters.js'
export { MAX_SLUG_FILTERS as MAX_DEVICE_FILTERS } from './listFilters.js'

export type FiltersResult = { ok: true; filters: CaseStudyFilters } | { ok: false; error: string }

export function parseCaseStudyFilters(query: Record<string, unknown>): FiltersResult {
  const parsed = parseListFilters(query, 'device')
  if (!parsed.ok) return parsed
  const { slugs, ...rest } = parsed.filters
  return { ok: true, filters: { ...rest, devices: slugs } }
}
