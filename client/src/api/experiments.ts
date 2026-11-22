import { NotFoundError, getJson } from './caseStudies'
import {
  type ContentLang,
  type ExperimentDetail,
  type ExperimentFilters,
  type ExperimentSummary,
  type MaterialOption,
  type Paginated,
} from './types'

type FetchExperimentsOptions = {
  page: number
  pageSize: number
  filters: ExperimentFilters
  signal?: AbortSignal
}

export function fetchExperiments({
  page,
  pageSize,
  filters,
  signal,
}: FetchExperimentsOptions): Promise<Paginated<ExperimentSummary>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    lang: filters.lang,
  })
  if (filters.q) params.set('q', filters.q)
  if (filters.ages.length) params.set('age', filters.ages.join(','))
  if (filters.difficulties.length) params.set('difficulty', filters.difficulties.join(','))
  if (filters.materials.length) params.set('material', filters.materials.join(','))

  return getJson(`/api/experiments?${params}`, signal)
}

export async function fetchMaterials(lang: ContentLang, signal?: AbortSignal): Promise<MaterialOption[]> {
  const params = new URLSearchParams({ lang })
  const body = await getJson<{ items: MaterialOption[] }>(`/api/materials?${params}`, signal)
  return body.items
}

export async function fetchExperiment(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<ExperimentDetail> {
  const params = new URLSearchParams({ lang })
  const res = await fetch(`/api/experiments/${encodeURIComponent(slug)}?${params}`, { signal })
  if (res.status === 404) throw new NotFoundError('Experiment not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as ExperimentDetail
}
