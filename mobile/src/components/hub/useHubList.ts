import { useCallback, useState } from 'react'

import { fetchHubCategories } from '../../api/deviceHub'
import { LIST_PAGE_SIZE } from '../lists/usePagedList'
import { type ContentLang, type HubCategory, type HubDevice, type HubShelf } from '../../shared'
import { useLoad, type Load } from '../data/useLoad'

/** The shelves the Device Hub offers students (the web's tabs; `toy` holds the achievement badges and has no tab). */
export const HUB_TABS = ['iot', 'lab'] as const satisfies readonly HubShelf[]
export type HubTab = (typeof HUB_TABS)[number]

export type HubListApi = {
  load: Load<HubCategory[]>
  reload: () => void
  tab: HubTab
  selectTab: (tab: HubTab) => void
  /** null: every category. */
  category: string | null
  selectCategory: (slug: string | null) => void
  /** The devices of the chosen category (or all), and how many of them are shown so far (12 a step, as the lists). */
  devices: HubDevice[]
  shown: HubDevice[]
  showMore: () => void
}

/**
 * The Device Hub's published shelf in `lang`: its categories, the chosen tab and category, and the first 12 devices,
 * 12 more on each `showMore`. The API returns a whole shelf at once, so the paging is on the screen.
 */
export function useHubList(lang: ContentLang): HubListApi {
  const [tab, setTab] = useState<HubTab>('iot')
  const [category, setCategory] = useState<string | null>(null)
  const [visible, setVisible] = useState(LIST_PAGE_SIZE)
  const { load, reload } = useLoad(`hub:${tab}:${lang}`, (signal) => fetchHubCategories(lang, tab, signal))

  const categories = load.kind === 'ready' ? load.data : []
  const chosen = categories.find((c) => c.slug === category)
  const devices = chosen ? chosen.devices : categories.flatMap((c) => c.devices)

  const selectTab = useCallback((next: HubTab) => {
    setTab(next)
    setCategory(null)
    setVisible(LIST_PAGE_SIZE)
  }, [])
  const selectCategory = useCallback((slug: string | null) => {
    setCategory(slug)
    setVisible(LIST_PAGE_SIZE)
  }, [])
  const showMore = useCallback(() => setVisible((n) => n + LIST_PAGE_SIZE), [])

  return { load, reload, tab, selectTab, category: chosen ? chosen.slug : null, selectCategory, devices, shown: devices.slice(0, visible), showMore }
}
