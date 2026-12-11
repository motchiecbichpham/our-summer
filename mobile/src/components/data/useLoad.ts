import { useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiNetworkError, ApiRequestError } from '../../api/client'

const NOT_FOUND = 404

export type Load<T> = { kind: 'loading' } | { kind: 'notFound' } | { kind: 'error'; offline: boolean } | { kind: 'ready'; data: T }

type Result<T> = { key: string; load: Load<T> }

export type LoadApi<T> = {
  load: Load<T>
  /** From scratch: the spinner, then the reply (Try again). */
  reload: () => void
  /** In the background: the data on screen stays until the new reply; a failed refresh keeps it. */
  refresh: () => void
}

/**
 * One GET, asked again when `key` changes (slug, language), on `reload` or `refresh`; a stale reply is aborted. Shared
 * by the content screens (AI Basics, the experiment, Home, Practice, Stars, the hubs) and the play sessions.
 */
export function useLoad<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>): LoadApi<T> {
  const [attempt, setAttempt] = useState(0)
  const [refreshes, setRefreshes] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)
  const current = `${key}:${attempt}`
  // Read once per request: callers pass a fresh arrow on every render.
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher
  const shown = useRef<Result<T> | null>(null)
  shown.current = result

  useEffect(() => {
    const controller = new AbortController()
    const hasData = shown.current?.key === current && shown.current.load.kind === 'ready'
    fetcherRef.current(controller.signal)
      .then((data) => setResult({ key: current, load: { kind: 'ready', data } }))
      .catch((err: unknown) => {
        if (controller.signal.aborted || hasData) return
        const notFound = err instanceof ApiRequestError && err.status === NOT_FOUND
        setResult({ key: current, load: notFound ? { kind: 'notFound' } : { kind: 'error', offline: err instanceof ApiNetworkError } })
      })
    return () => controller.abort()
  }, [current, refreshes])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const refresh = useCallback(() => setRefreshes((n) => n + 1), [])
  return { load: result?.key === current ? result.load : { kind: 'loading' }, reload, refresh }
}

/**
 * `useLoad` for a screen under others in the stack (a list, a lesson, the experiment, Home): it refreshes each time it
 * is shown again (back from the lesson, the activity or the lab), keeping its data on screen meanwhile. Not on the
 * first focus.
 */
export function useFocusedLoad<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>): LoadApi<T> {
  const api = useLoad(key, fetcher)
  const { refresh } = api
  const focused = useRef(false)
  useFocusEffect(
    useCallback(() => {
      if (focused.current) refresh()
      focused.current = true
    }, [refresh]),
  )
  return api
}
