import {
  type CaseStudyDetail,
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

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as { error?: unknown }
      if (typeof body.error === 'string') message = body.error
    } catch {
      // Not a JSON body (a proxy's error page): keep the status message.
    }
    throw new Error(message)
  }

  return (await res.json()) as T
}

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

export async function fetchDevices(lang: ContentLang, signal?: AbortSignal): Promise<DeviceOption[]> {
  const params = new URLSearchParams({ lang })
  const body = await getJson<{ items: DeviceOption[] }>(`/api/devices?${params}`, signal)
  return body.items
}

export class NotFoundError extends Error {}

export async function fetchCaseStudy(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<CaseStudyDetail> {
  const params = new URLSearchParams({ lang })
  const res = await fetch(`/api/case-studies/${encodeURIComponent(slug)}?${params}`, { signal })
  if (res.status === 404) throw new NotFoundError('Case study not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as CaseStudyDetail
}
