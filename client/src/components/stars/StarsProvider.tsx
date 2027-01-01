import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getStars } from '../../api/stars'
import { type StarSummary } from '../../api/types'
import { useSession } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { StarsContext } from './starsContext'

/**
 * The stars shown around every page (the level card, the star chip). Signed out: nothing is requested. `reload` keeps
 * the last value on screen while it loads; a failure only hides the stars, never the page.
 */
export function StarsProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n()
  const session = useSession()
  const userId = session.status === 'signed-in' ? session.user.id : null
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<{ userId: number | string; summary: StarSummary } | null>(null)

  useEffect(() => {
    if (userId === null || attempt === 0) return
    const controller = new AbortController()
    getStars(lang, controller.signal)
      .then((summary) => setLoaded({ userId, summary }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error('Could not load the stars summary', err)
        setLoaded(null)
      })
    return () => controller.abort()
  }, [userId, lang, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const summary = loaded && loaded.userId === userId ? loaded.summary : null
  const value = useMemo(() => ({ summary, reload }), [summary, reload])
  return <StarsContext.Provider value={value}>{children}</StarsContext.Provider>
}
