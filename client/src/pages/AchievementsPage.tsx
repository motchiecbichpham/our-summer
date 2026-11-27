import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { getStars } from '../api/stars'
import { SignInRequiredError } from '../api/practice'
import { type StarSummary } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { StarCurrent } from '../components/stars/StarCurrent'
import { StarRecent } from '../components/stars/StarRecent'
import { StarRulesCard } from '../components/stars/StarRulesCard'
import { ToyShelf } from '../components/stars/ToyShelf'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'

// The toy box: the student's level, the 8 toy badges with their progress, how to earn stars and the latest
// awards (docs/specs/achievements.md, "Achievements page"). Private, like the rest of the profile.

const BADGE_COUNT = 8

type LoadResult = { attempt: number; summary: StarSummary } | { attempt: number; error: true }

function AchievementsFrame({ children }: { children?: ReactNode }) {
  const { t } = useI18n()
  return (
    <PageShell activeNavId="achievements">
      <main className="home-body">
        <div className="page-container achievements-page">
          <h1 className="title achievements-page__title">{t('achievements.title')}</h1>
          {children}
        </div>
      </main>
    </PageShell>
  )
}

export function AchievementsPage() {
  return (
    <RequireSession loading={<AchievementsFrame><AchievementsSkeleton /></AchievementsFrame>}>
      <AchievementsContent />
    </RequireSession>
  )
}

function AchievementsSkeleton() {
  const { t } = useI18n()
  return (
    <>
      <p className="visually-hidden" role="status">{t('achievements.loading')}</p>
      <div className="card star-current star-current--skeleton" aria-hidden="true">
        <span className="skeleton star-current__toy" />
        <div className="star-current__body">
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line" />
        </div>
      </div>
      <ul className="toy-shelf__grid toy-shelf__grid--skeleton" aria-hidden="true">
        {Array.from({ length: BADGE_COUNT }, (_, i) => (
          <li key={i} className="toy-shelf__slot">
            <span className="skeleton toy-shelf__skeleton" />
          </li>
        ))}
      </ul>
    </>
  )
}

function AchievementsContent() {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const current = result?.attempt === attempt ? result : null

  // A 401: refresh the session; RequireSession then sends the student to sign-in.
  const onSignedOut = useCallback(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const controller = new AbortController()
    getStars(lang, controller.signal)
      .then((summary) => setResult({ attempt, summary }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof SignInRequiredError) {
          onSignedOut()
          return
        }
        console.error(err)
        setResult({ attempt, error: true })
      })
    return () => controller.abort()
  }, [attempt, lang, onSignedOut])

  useEffect(() => {
    const previous = document.title
    document.title = `${t('achievements.docTitle')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  if (current && 'error' in current) {
    return (
      <AchievementsFrame>
        <div className="page-state">
          <Callout tone="warn" title={t('achievements.error')}>
            <Button className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
              {t('achievements.retry')}
            </Button>
          </Callout>
        </div>
      </AchievementsFrame>
    )
  }

  const summary = current && 'summary' in current ? current.summary : null
  return (
    <AchievementsFrame>
      {summary ? (
        <>
          <StarCurrent summary={summary} />
          <ToyShelf summary={summary} />
          <div className="achievements-page__grid">
            <StarRulesCard />
            <StarRecent summary={summary} />
          </div>
        </>
      ) : (
        <AchievementsSkeleton />
      )}
    </AchievementsFrame>
  )
}
