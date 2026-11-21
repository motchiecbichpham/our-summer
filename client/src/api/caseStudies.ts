import {
  type CaseStudyFilters,
  type ContentLang,
  type CaseStudySummary,
  type DeviceOption,
  type Paginated,
} from './types'

type FetchCaseStudiesOptions = {
  page: number
  pageSize: number
  filters: CaseStudyFilters
  signal?: AbortSignal
}

/** Fetches JSON and throws with the server's `error` message on a non-2xx response. */
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as { error?: unknown }
      if (typeof body.error === 'string') message = body.error
    } catch {
      // body wasn't JSON
    }
    throw new Error(message)
  }

  return (await res.json()) as T
}

/** Loads one page of published case studies matching the search and filters. */
export function fetchCaseStudies({
  page,
  pageSize,
  filters,
  signal,
}: FetchCaseStudiesOptions): Promise<Paginated<CaseStudySummary>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    lang: filters.lang,
  })
  if (filters.q) params.set('q', filters.q)
  if (filters.ages.length) params.set('age', filters.ages.join(','))
  if (filters.difficulties.length) params.set('difficulty', filters.difficulties.join(','))
  if (filters.devices.length) params.set('device', filters.devices.join(','))

  return getJson(`/api/case-studies?${params}`, signal)
}

/** Devices used by at least one published case, named and sorted A–Z in `lang`. */
export async function fetchDevices(lang: ContentLang, signal?: AbortSignal): Promise<DeviceOption[]> {
  const params = new URLSearchParams({ lang })
  const body = await getJson<{ items: DeviceOption[] }>(`/api/devices?${params}`, signal)
  return body.items
}
