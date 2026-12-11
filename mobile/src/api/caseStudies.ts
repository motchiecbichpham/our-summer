// Port of client/src/api/caseStudies.ts on the mobile apiFetch (a 404 is an `ApiRequestError` with status 404).
import { type CaseStudyDetail, type CaseStudyFilters, type CaseStudySummary, type ContentLang, type DeviceOption, type Paginated } from '../shared'
import { apiFetch } from './client'

type FetchCaseStudiesOptions = { page: number; pageSize: number; filters: CaseStudyFilters; signal?: AbortSignal }

/** `GET /api/case-studies`: one page of published cases, searched and filtered (docs/specs/case-study-search-filters.md). */
export function fetchCaseStudies({ page, pageSize, filters, signal }: FetchCaseStudiesOptions): Promise<Paginated<CaseStudySummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang: filters.lang })
  if (filters.q) params.set('q', filters.q)
  if (filters.ages.length) params.set('age', filters.ages.join(','))
  if (filters.difficulties.length) params.set('difficulty', filters.difficulties.join(','))
  if (filters.devices.length) params.set('device', filters.devices.join(','))
  return apiFetch(`/api/case-studies?${params}`, { signal })
}

/** `GET /api/devices`: the devices the Device filter offers. */
export async function fetchDevices(lang: ContentLang, signal?: AbortSignal): Promise<DeviceOption[]> {
  const params = new URLSearchParams({ lang })
  const body = await apiFetch<{ items: DeviceOption[] }>(`/api/devices?${params}`, { signal })
  return body.items
}

/** `GET /api/case-studies/:slug`: a case in full; rejects with a 404 `ApiRequestError` if unknown. */
export function fetchCaseStudy(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<CaseStudyDetail> {
  const params = new URLSearchParams({ lang })
  return apiFetch(`/api/case-studies/${encodeURIComponent(slug)}?${params}`, { signal })
}
