import { MATERIAL_VIEWS, type MaterialView, type MessageKey } from '../../shared'

/** The six views of a Device Hub object, in the order the API lists them (`MATERIAL_VIEWS`), with their labels. */
export const HUB_VIEWS: readonly { view: MaterialView; labelKey: MessageKey }[] = MATERIAL_VIEWS.map((view) => ({
  view,
  labelKey: `material.view.${view.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())}` as MessageKey,
}))

/** The API path of a device's front-right view (a case's device is a Device Hub object of the same slug). */
export const frontViewUrl = (slug: string) => `/api/device-hub/${encodeURIComponent(slug)}/images/front-right`

/** `imageUrl` (the front-right view, with its version) turned into another view of the same object. */
export const viewUrl = (imageUrl: string, view: MaterialView) => imageUrl.replace('/images/front-right', `/images/${view}`)
