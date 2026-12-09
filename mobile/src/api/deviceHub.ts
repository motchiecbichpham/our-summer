// Port of client/src/api/deviceHub.ts on the mobile apiFetch. Published shelves only: the web's hub drafts
// (`/api/admin/hub-drafts`) are admin work and have no mobile port.
import { type ContentLang, type HubCategory, type HubDeviceDetail, type HubShelf } from '../shared'
import { apiFetch } from './client'

/** `GET /api/device-hub`: the categories of a shelf, with their devices. */
export async function fetchHubCategories(lang: ContentLang, shelf: HubShelf, signal?: AbortSignal): Promise<HubCategory[]> {
  const params = new URLSearchParams({ lang, shelf })
  const body = await apiFetch<{ categories: HubCategory[] }>(`/api/device-hub?${params}`, { signal })
  return body.categories
}

/** `GET /api/device-hub/:slug`: one object; rejects with a 404 `ApiRequestError` if unknown. */
export function fetchHubDevice(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<HubDeviceDetail> {
  const params = new URLSearchParams({ lang })
  return apiFetch(`/api/device-hub/${encodeURIComponent(slug)}?${params}`, { signal })
}
