import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiNetworkError } from '../../api/client'
import { fetchCourses } from '../../api/lifeScience'
import { type ContentLang, type LifeScienceCourseSummary } from '../../shared'

/** The web list's page size (`LIST_PAGE_SIZE` in client/src/components/lists/usePagedList.ts). */
export const COURSES_PAGE_SIZE = 12

export type CourseListState =
  | { kind: 'loading' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'ready'; items: LifeScienceCourseSummary[]; total: number; hasMore: boolean; moreFailed: boolean; loadingMore: boolean }

type Loaded = { key: string; items: LifeScienceCourseSummary[]; page: number; totalPages: number; total: number }
type Failure = { key: string; offline: boolean; during: 'first' | 'more' }

/**
 * The courses in `lang`, 12 a page: page 1 first, then `loadMore` appends the next page. A new `lang` or `reload`
 * starts over from page 1. A failed next page keeps the courses already loaded.
 */
export function useCourseList(lang: ContentLang): { state: CourseListState; loadMore: () => void; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [moreKey, setMoreKey] = useState<string | null>(null)
  const key = `${lang}:${attempt}`
  // The next-page request in flight, if any. A ref, so two presses in the same tick see the first one.
  const moreRequest = useRef<AbortController | null>(null)

  // A new language or reload, or leaving the screen, drops the request for a page of the old list.
  useEffect(() => {
    return () => {
      moreRequest.current?.abort()
      moreRequest.current = null
      setMoreKey(null)
    }
  }, [key])

  useEffect(() => {
    const controller = new AbortController()
    fetchCourses({ page: 1, pageSize: COURSES_PAGE_SIZE, lang, signal: controller.signal })
      .then((p) => setLoaded({ key, items: p.items, page: p.page, totalPages: p.totalPages, total: p.total }))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setFailure({ key, offline: err instanceof ApiNetworkError, during: 'first' })
      })
    return () => controller.abort()
  }, [lang, key])

  const current = loaded?.key === key ? loaded : null
  const loadMore = useCallback(() => {
    if (!current || current.page >= current.totalPages || moreRequest.current) return
    const controller = new AbortController()
    moreRequest.current = controller
    setMoreKey(key)
    setFailure(null)
    fetchCourses({ page: current.page + 1, pageSize: COURSES_PAGE_SIZE, lang, signal: controller.signal })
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
  }, [current, key, lang])

  const reload = useCallback(() => {
    setFailure(null)
    setAttempt((n) => n + 1)
  }, [])

  const failed = failure?.key === key ? failure : null
  if (current) {
    const state: CourseListState = {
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
