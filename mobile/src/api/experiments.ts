// Port of client/src/api/experiments.ts on the mobile apiFetch.
import { type ContentLang, type ExperimentDetail, type ExperimentFilters, type ExperimentSummary, type MaterialOption, type Paginated } from '../shared'
import { apiFetch } from './client'

type FetchExperimentsOptions = { page: number; pageSize: number; filters: ExperimentFilters; signal?: AbortSignal }

/** `GET /api/experiments`: one page of published experiments, searched and filtered (docs/specs/chemistry-lab-list.md). */
export function fetchExperiments({ page, pageSize, filters, signal }: FetchExperimentsOptions): Promise<Paginated<ExperimentSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang: filters.lang })
  if (filters.q) params.set('q', filters.q)
  if (filters.ages.length) params.set('age', filters.ages.join(','))
  if (filters.difficulties.length) params.set('difficulty', filters.difficulties.join(','))
  if (filters.materials.length) params.set('material', filters.materials.join(','))
  return apiFetch(`/api/experiments?${params}`, { signal })
}

/** `GET /api/materials`: the materials the Material filter offers. */
export async function fetchMaterials(lang: ContentLang, signal?: AbortSignal): Promise<MaterialOption[]> {
  const params = new URLSearchParams({ lang })
  const body = await apiFetch<{ items: MaterialOption[] }>(`/api/materials?${params}`, { signal })
  return body.items
}

/** `GET /api/experiments/:slug`: an experiment in full; rejects with a 404 `ApiRequestError` if unknown. */
export function fetchExperiment(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<ExperimentDetail> {
  const params = new URLSearchParams({ lang })
  return apiFetch(`/api/experiments/${encodeURIComponent(slug)}?${params}`, { signal })
}
