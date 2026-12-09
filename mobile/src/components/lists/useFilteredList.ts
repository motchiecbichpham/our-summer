import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { type AgeGroup, type ContentLang, type Paginated } from '../../shared'
import { usePagedList, type PagedListState } from './usePagedList'

/**
 * The search and filters of a list screen: Age group and Difficulty on every list, plus one list-specific group of
 * slugs (`options`: the lab's Material, the case studies' Device).
 */
export type ListFilters = { q: string; ages: AgeGroup[]; difficulties: number[]; options: string[] }
export type FilterGroup = Exclude<keyof ListFilters, 'q'>

export const NO_FILTERS: ListFilters = { q: '', ages: [], difficulties: [], options: [] }

/** The web's search delay (`SEARCH_DELAY_MS` in client/src/components/lists/ListToolbar.tsx). */
const SEARCH_DELAY_MS = 300
export const MAX_QUERY_LENGTH = 100

export const hasFilters = (f: ListFilters) => f.q !== '' || f.ages.length + f.difficulties.length + f.options.length > 0

const toggled = <T,>(values: T[], value: T): T[] => (values.includes(value) ? values.filter((v) => v !== value) : [...values, value])

/** What a list needs to say about itself: how to ask for a page and for the options of its own filter group. */
export type FilteredListSource<T, O> = {
  fetchPage: (page: number, filters: ListFilters, lang: ContentLang, signal: AbortSignal) => Promise<Paginated<T>>
  fetchOptions: (lang: ContentLang, signal: AbortSignal) => Promise<O[]>
}

export type FilteredListApi<T, O> = {
  state: PagedListState<T>
  filters: ListFilters
  /** What the search field shows; `filters.q` follows it after a pause in typing. */
  searchText: string
  setSearchText: (text: string) => void
  /** null until loaded, or when loading them failed (the list still works, without that filter group). */
  options: O[] | null
  /** Adds the value to the group's filter, or takes it off when already chosen. */
  toggle: (group: FilterGroup, value: string | number) => void
  clearFilters: () => void
  /** The search and every filter. */
  clearAll: () => void
  loadMore: () => void
  reload: () => void
}

/** A list in `lang`, 12 a page, for the chosen search and filters; any change starts again from page 1. */
export function useFilteredList<T, O>(lang: ContentLang, source: FilteredListSource<T, O>): FilteredListApi<T, O> {
  const [filters, setFilters] = useState<ListFilters>(NO_FILTERS)
  const [searchText, setSearchText] = useState('')
  const [options, setOptions] = useState<O[] | null>(null)
  const sourceRef = useRef(source)
  useEffect(() => {
    sourceRef.current = source
  })

  const queryKey = useMemo(() => JSON.stringify([lang, filters]), [lang, filters])
  const fetchPage = useCallback(
    (page: number, signal: AbortSignal) => sourceRef.current.fetchPage(page, filters, lang, signal),
    [lang, filters],
  )
  const { state, loadMore, reload } = usePagedList(queryKey, fetchPage)

  useEffect(() => {
    const controller = new AbortController()
    sourceRef.current
      .fetchOptions(lang, controller.signal)
      .then(setOptions)
      .catch(() => {
        // The filter group is left out; the list works without it (the web specs, "GET /api/materials", "GET /api/devices").
        if (!controller.signal.aborted) setOptions(null)
      })
    return () => controller.abort()
  }, [lang])

  useEffect(() => {
    const q = searchText.trim().slice(0, MAX_QUERY_LENGTH)
    const id = setTimeout(() => setFilters((f) => (f.q === q ? f : { ...f, q })), SEARCH_DELAY_MS)
    return () => clearTimeout(id)
  }, [searchText])

  const toggle = useCallback(
    (group: FilterGroup, value: string | number) => setFilters((f) => ({ ...f, [group]: toggled<string | number>(f[group], value) })),
    [],
  )
  const clearFilters = useCallback(() => setFilters((f) => ({ ...NO_FILTERS, q: f.q })), [])
  const clearAll = useCallback(() => {
    setSearchText('')
    setFilters(NO_FILTERS)
  }, [])

  return { state, filters, searchText, setSearchText, options, toggle, clearFilters, clearAll, loadMore, reload }
}
