import { type ExperimentFilters } from '../types/experiment.js'
import { parseListFilters } from './shared/listFilters.js'

export type ExperimentFiltersResult = { ok: true; filters: ExperimentFilters } | { ok: false; error: string }

export function parseExperimentFilters(query: Record<string, unknown>): ExperimentFiltersResult {
  const parsed = parseListFilters(query, 'material')
  if (!parsed.ok) return parsed
  const { slugs, ...rest } = parsed.filters
  return { ok: true, filters: { ...rest, materials: slugs } }
}
