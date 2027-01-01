import { type CaseStudyFilters } from '../types/caseStudy.js'
import { parseListFilters } from './shared/listFilters.js'

export type FiltersResult = { ok: true; filters: CaseStudyFilters } | { ok: false; error: string }

export function parseCaseStudyFilters(query: Record<string, unknown>): FiltersResult {
  const parsed = parseListFilters(query, 'device')
  if (!parsed.ok) return parsed
  const { slugs, ...rest } = parsed.filters
  return { ok: true, filters: { ...rest, devices: slugs } }
}
