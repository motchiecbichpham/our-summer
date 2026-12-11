import { useCallback, useEffect, useState } from 'react'

import { ApiNetworkError, ApiRequestError } from '../../api/client'
import { fetchCourse } from '../../api/lifeScience'
import { type ContentLang, type LifeScienceCourseDetail } from '../../shared'

const NOT_FOUND = 404

export type CourseState =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error'; offline: boolean }
  | { kind: 'ready'; course: LifeScienceCourseDetail }

type Result = { key: string; state: CourseState }

/** One course in `lang`; refetches when the slug or language changes, and `reload` asks again. */
export function useCourse(slug: string, lang: ContentLang): { state: CourseState; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = `${slug}:${lang}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    fetchCourse(slug, lang, controller.signal)
      .then((course) => setResult({ key, state: { kind: 'ready', course } }))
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
