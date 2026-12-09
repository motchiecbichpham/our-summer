import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiNetworkError, ApiRequestError } from '../../api/client'

const NOT_FOUND = 404

export type Load<T> = { kind: 'loading' } | { kind: 'notFound' } | { kind: 'error'; offline: boolean } | { kind: 'ready'; data: T }

type Result<T> = { key: string; load: Load<T> }

/**
 * One GET, asked again when `key` changes (slug, language) or on `reload`; a stale reply is aborted. The AI Basics
 * screens share it: the list, the lesson and the play session.
 */
export function useLoad<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>): { load: Load<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)
  const current = `${key}:${attempt}`
  // Read once per key: callers pass a fresh arrow on every render.
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    const controller = new AbortController()
    fetcherRef.current(controller.signal)
      .then((data) => setResult({ key: current, load: { kind: 'ready', data } }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const notFound = err instanceof ApiRequestError && err.status === NOT_FOUND
        setResult({ key: current, load: notFound ? { kind: 'notFound' } : { kind: 'error', offline: err instanceof ApiNetworkError } })
      })
    return () => controller.abort()
  }, [current])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { load: result?.key === current ? result.load : { kind: 'loading' }, reload }
}
