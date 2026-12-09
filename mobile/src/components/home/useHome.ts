import { useCallback, useEffect, useState } from 'react'

import { ApiNetworkError } from '../../api/client'
import { getHome } from '../../api/home'
import { type ContentLang, type HomeResponse } from '../../shared'

export type HomeState = { kind: 'loading' } | { kind: 'error'; offline: boolean } | { kind: 'ready'; home: HomeResponse }

type Result = { attempt: number; state: HomeState }

/** Loads `GET /api/home` in `lang`; `reload` asks again (retry, or after the age range changes). */
export function useHome(lang: ContentLang): { state: HomeState; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getHome(lang, controller.signal)
      .then((home) => setResult({ attempt, state: { kind: 'ready', home } }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        // A 401 already moved the session to signed-out, and RequireSession leaves for sign-in.
        setResult({ attempt, state: { kind: 'error', offline: err instanceof ApiNetworkError } })
      })
    return () => controller.abort()
  }, [lang, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const state: HomeState = result?.attempt === attempt ? result.state : { kind: 'loading' }
  return { state, reload }
}
