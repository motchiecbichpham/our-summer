import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { type ContentLang, type Paginated } from '../../api/types'
import { useI18n } from '../../i18n'
import { withChanges, type ListQuery, type ListQueryCodec } from '../../lib/listQuery'

export const LIST_PAGE_SIZE = 12

export type FetchListPage<T> = (
  query: ListQuery,
  lang: ContentLang,
  pageSize: number,
  signal: AbortSignal,
) => Promise<Paginated<T>>

type LoadResult<T> = { key: string; data: Paginated<T> } | { key: string; error: string }

export type ListLoadState<T> =
  | { status: 'loading'; previous: Paginated<T> | null }
  | { status: 'loaded'; data: Paginated<T> }
  | { status: 'error'; message: string }

/** The last page, when the page asked for is past the end of a non-empty list; otherwise null. */
export function pastEndPage<T>(state: ListLoadState<T>): number | null {
  if (state.status !== 'loaded') return null
  const { total, items, totalPages } = state.data
  return total > 0 && items.length === 0 ? totalPages : null
}

export function usePagedList<T>(basePath: string, codec: ListQueryCodec, fetchPage: FetchListPage<T>) {
  const { lang } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()

  const query = useMemo(() => codec.parse(new URLSearchParams(location.search)), [codec, location.search])
  const search = codec.toSearch(query)
  const filtersKey = codec.toSearch({ ...query, page: 1 })
  const { page } = query

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult<T> | null>(null)
  const requestKey = `${search}:${lang}:${attempt}`

  let state: ListLoadState<T>
  if (result?.key !== requestKey) {
    state = { status: 'loading', previous: result && 'data' in result ? result.data : null }
  } else if ('data' in result) {
    state = { status: 'loaded', data: result.data }
  } else {
    state = { status: 'error', message: result.error }
  }

  const scrollRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const last = useRef({ page, filtersKey })

  const goTo = useCallback(
    (next: ListQuery, replace: boolean) => {
      navigate({ search: codec.toSearch(next) }, { replace })
    },
    [navigate, codec],
  )

  useEffect(() => {
    if (location.search !== search) {
      navigate({ search }, { replace: true })
    }
  }, [location.search, search, navigate])

  useEffect(() => {
    if (location.search !== search) return
    const controller = new AbortController()
    const key = `${search}:${lang}:${attempt}`

    fetchPage(query, lang, LIST_PAGE_SIZE, controller.signal)
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setResult({ key, error: err instanceof Error ? err.message : 'Unknown error' })
      })

    return () => controller.abort()
  }, [location.search, search, query, lang, attempt, fetchPage])

  useEffect(() => {
    const previous = last.current
    last.current = { page, filtersKey }
    if (previous.page === page || previous.filtersKey !== filtersKey) return
    scrollRef.current?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }, [page, filtersKey])

  const hrefFor = (n: number) => `${basePath}${codec.toSearch(withChanges(query, { page: n }))}`
  const retry = () => setAttempt((n) => n + 1)

  return { query, state, goTo, hrefFor, retry, scrollRef, headingRef }
}
