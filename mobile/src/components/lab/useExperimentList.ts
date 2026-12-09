import { useCallback, useEffect, useMemo, useState } from 'react'


import { fetchExperiments, fetchMaterials } from '../../api/experiments'
import {
  type AgeGroup,
  type ContentLang,
  type ExperimentFilters,
  type ExperimentSummary,
  type MaterialOption,
} from '../../shared'
import { usePagedList, LIST_PAGE_SIZE, type PagedListState } from '../lists/usePagedList'

/** The search and filters the student chose (docs/specs/chemistry-lab-list.md: search, age, difficulty, material). */
export type LabFilters = { q: string; ages: AgeGroup[]; difficulties: number[]; materials: string[] }
export type LabFilterGroup = Exclude<keyof LabFilters, 'q'>

export const NO_FILTERS: LabFilters = { q: '', ages: [], difficulties: [], materials: [] }

/** The web's search delay (`SEARCH_DELAY_MS` in client/src/components/lists/ListToolbar.tsx). */
const SEARCH_DELAY_MS = 300
export const MAX_QUERY_LENGTH = 100

export const hasFilters = (f: LabFilters) => f.q !== '' || f.ages.length + f.difficulties.length + f.materials.length > 0

const toggled = <T,>(values: T[], value: T): T[] => (values.includes(value) ? values.filter((v) => v !== value) : [...values, value])

export type ExperimentListApi = {
  state: PagedListState<ExperimentSummary>
  filters: LabFilters
  /** What the search field shows; `filters.q` follows it after a pause in typing. */
  searchText: string
  setSearchText: (text: string) => void
  /** null until loaded, or when loading them failed (the list still works, without the Material filter). */
  materials: MaterialOption[] | null
  /** Adds the value to the group's filter, or takes it off when already chosen. */
  toggle: (group: LabFilterGroup, value: string | number) => void
  clearFilters: () => void
  /** The search and every filter. */
  clearAll: () => void
  loadMore: () => void
  reload: () => void
}

/** The experiments in `lang`, 12 a page, for the chosen search and filters; any change starts again from page 1. */
export function useExperimentList(lang: ContentLang): ExperimentListApi {
  const [filters, setFilters] = useState<LabFilters>(NO_FILTERS)
  const [searchText, setSearchText] = useState('')
  const [materials, setMaterials] = useState<MaterialOption[] | null>(null)

  const queryKey = useMemo(() => JSON.stringify([lang, filters]), [lang, filters])
  const fetchPage = useCallback(
    (page: number, signal: AbortSignal) =>
      fetchExperiments({
        page,
        pageSize: LIST_PAGE_SIZE,
        filters: { q: filters.q || null, ages: filters.ages, difficulties: filters.difficulties, materials: filters.materials, lang } satisfies ExperimentFilters,
        signal,
      }),
    [lang, filters],
  )
  const { state, loadMore, reload } = usePagedList(queryKey, fetchPage)

  useEffect(() => {
    const controller = new AbortController()
    fetchMaterials(lang, controller.signal)
      .then(setMaterials)
      .catch(() => {
        // The Material filter is left out; the list works without it (spec, "GET /api/materials").
        if (!controller.signal.aborted) setMaterials(null)
      })
    return () => controller.abort()
  }, [lang])

  useEffect(() => {
    const q = searchText.trim().slice(0, MAX_QUERY_LENGTH)
    const id = setTimeout(() => setFilters((f) => (f.q === q ? f : { ...f, q })), SEARCH_DELAY_MS)
    return () => clearTimeout(id)
  }, [searchText])

  const toggle = useCallback(
    (group: LabFilterGroup, value: string | number) =>
      setFilters((f) => ({ ...f, [group]: toggled<string | number>(f[group], value) })),
    [],
  )
  const clearFilters = useCallback(() => setFilters((f) => ({ ...NO_FILTERS, q: f.q })), [])

  const clearAll = useCallback(() => {
    setSearchText('')
    setFilters(NO_FILTERS)
  }, [])

  return { state, filters, searchText, setSearchText, materials, toggle, clearFilters, clearAll, loadMore, reload }
}
