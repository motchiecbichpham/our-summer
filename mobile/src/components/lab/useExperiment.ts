import { useCallback, useEffect, useState } from 'react'

import { ApiNetworkError, ApiRequestError } from '../../api/client'
import { fetchExperiment } from '../../api/experiments'
import { type ContentLang, type ExperimentDetail } from '../../shared'

const NOT_FOUND = 404

export type ExperimentState =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'ready'; experiment: ExperimentDetail }

type Result = { key: string; state: ExperimentState }

/** One experiment in `lang`; refetches when the slug or language changes, and `reload` asks again. */
export function useExperiment(slug: string, lang: ContentLang): { state: ExperimentState; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = `${slug}:${lang}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    fetchExperiment(slug, lang, controller.signal)
      .then((experiment) => setResult({ key, state: { kind: 'ready', experiment } }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const notFound = err instanceof ApiRequestError && err.status === NOT_FOUND
        setResult({ key, state: notFound ? { kind: 'notFound' } : { kind: 'error', offline: err instanceof ApiNetworkError } })
      })
    return () => controller.abort()
  }, [slug, lang, key])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { state: result?.key === key ? result.state : { kind: 'loading' }, reload }
}
