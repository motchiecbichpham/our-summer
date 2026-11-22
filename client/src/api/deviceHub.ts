import { NotFoundError, getJson } from './caseStudies'
import { type ContentLang, type HubCategory, type HubDeviceDetail } from './types'

export async function fetchHubCategories(lang: ContentLang, signal?: AbortSignal): Promise<HubCategory[]> {
  const params = new URLSearchParams({ lang })
  const body = await getJson<{ categories: HubCategory[] }>(`/api/device-hub?${params}`, signal)
  return body.categories
}

export async function fetchHubDevice(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<HubDeviceDetail> {
  const params = new URLSearchParams({ lang })
  const res = await fetch(`/api/device-hub/${encodeURIComponent(slug)}?${params}`, { signal })
  if (res.status === 404) throw new NotFoundError('Device not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as HubDeviceDetail
}
