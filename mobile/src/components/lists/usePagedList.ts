import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiNetworkError } from '../../api/client'
import { type Paginated } from '../../shared'

/** The web list's page size (`LIST_PAGE_SIZE` in client/src/components/lists/usePagedList.ts). */
export const LIST_PAGE_SIZE = 12

export type PagedListState<T> =
  | { kind: 'loading' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'ready'; items: T[]; total: number; hasMore: boolean; moreFailed: boolean; loadingMore: boolean }

/** Fetches one page of a list; the hook passes the page number and an AbortSignal. */
export type FetchPage<T> = (page: number, signal: AbortSignal) => Promise<Paginated<T>>

type Loaded<T> = { key: string; items: T[]; page: number; totalPages: number; total: number }
type Failure = { key: string; offline: boolean; during: 'first' | 'more' }

/**
 * A list 12 a page: page 1 first, then `loadMore` appends the next page. A new `queryKey` (the language and any
 * search or filters, as one string) or `reload` starts over from page 1. A failed next page keeps the items already
 * loaded. `fetchPage` may change on every render: the one from the render that starts a request is the one used.
 */
export function usePagedList<T>(
  queryKey: string,
  fetchPage: FetchPage<T>,
): { state: PagedListState<T>; loadMore: () => void; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [moreKey, setMoreKey] = useState<string | null>(null)
  const key = `${queryKey}:${attempt}`
  const fetchRef = useRef(fetchPage)
  useEffect(() => {
    fetchRef.current = fetchPage
  })
  // The next-page request in flight, if any. A ref, so two presses in the same tick see the first one.
  const moreRequest = useRef<AbortController | null>(null)

  // A new query or reload, or leaving the screen, drops the request for a page of the old list.
  useEffect(() => {
    return () => {
      moreRequest.current?.abort()
      moreRequest.current = null
      setMoreKey(null)
    }
  }, [key])

  useEffect(() => {
    const controller = new AbortController()
    fetchRef.current(1, controller.signal)
      .then((p) => setLoaded({ key, items: p.items, page: p.page, totalPages: p.totalPages, total: p.total }))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setFailure({ key, offline: err instanceof ApiNetworkError, during: 'first' })
      })
    return () => controller.abort()
  }, [key])

  const current = loaded?.key === key ? loaded : null
  const loadMore = useCallback(() => {
    if (!current || current.page >= current.totalPages || moreRequest.current) return
    const controller = new AbortController()
    moreRequest.current = controller
    setMoreKey(key)
    setFailure(null)
    fetchRef.current(current.page + 1, controller.signal)
      .then((p) =>
        setLoaded((prev) =>
          prev?.key === key
            ? { key, items: [...prev.items, ...p.items], page: p.page, totalPages: p.totalPages, total: p.total }
            : prev,
        ),
      )
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setFailure({ key, offline: err instanceof ApiNetworkError, during: 'more' })
      })
      .finally(() => {
        // Only this request's own end clears the flag; an aborted one was already replaced or dropped.
        if (moreRequest.current !== controller) return
        moreRequest.current = null
        setMoreKey(null)
      })
  }, [current, key])

  const reload = useCallback(() => {
    setFailure(null)
    setAttempt((n) => n + 1)
  }, [])

  const failed = failure?.key === key ? failure : null
  if (current) {
    const state: PagedListState<T> = {
      kind: 'ready',
      items: current.items,
      total: current.total,
      hasMore: current.page < current.totalPages,
      moreFailed: failed?.during === 'more',
      loadingMore: moreKey === key,
    }
    return { state, loadMore, reload }
  }
  if (failed) return { state: { kind: 'error', offline: failed.offline }, loadMore, reload }
  return { state: { kind: 'loading' }, loadMore, reload }
}
