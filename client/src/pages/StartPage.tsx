import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getHome } from '../api/home'
import { SignInRequiredError } from '../api/practice'
import { markTourDone, ProfileError, updateProfile } from '../api/profile'
import { type AgeGroup, type HomeResponse, type HomeSuggestion, type PublicUser } from '../api/types'
import { useAuth, useSession } from '../auth/useSession'
import { difficultyLabelKeys } from '../components/caseStudies/caseStudyDisplay'
import { PageShell } from '../components/layout'
import { STAR_VALUES } from '../components/stars/starRules'
import { ProductTour } from '../components/tour/ProductTour'
import { Button, Callout, Card } from '../components/ui'
import { useI18n, type MessageKey } from '../i18n'
import { AGE_GROUPS, ageButtonKeys } from '../lib/ageGroups'
import { suggestionPath } from '../lib/homeSuggestion'

// Home: a welcome for visitors, and one suggested first mission for a signed-in student, picked by their
// age range (docs/specs/home-onboarding.md). Not a dashboard: one suggestion, then links to the two lists.

const DOC_TITLE = 'Our Summer'

export function StartPage() {
  const session = useSession()

  useEffect(() => {
    const previous = document.title
    document.title = DOC_TITLE
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <PageShell activeNavId="home">
      <main className="home-body">
        <div className="page-container start-page">
          {session.status === 'loading' ? (
            <StartSkeleton />
          ) : session.status === 'signed-out' ? (
            <StartWelcome />
          ) : (
            <StartSignedIn user={session.user} />
          )}
        </div>
      </main>
    </PageShell>
  )
}

type LoadResult = { attempt: number; home: HomeResponse } | { attempt: number; error: true }

function StartSignedIn({ user }: { user: PublicUser }) {
  const { lang } = useI18n()
  const { refresh, setUser } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const current = result?.attempt === attempt ? result : null
  const [params, setParams] = useSearchParams()
  // `?tour=1` (Take the tour in the profile menu) asks for the tour; it stays in the URL until the tour ends or
  // loading fails (docs/specs/product-tour.md, "When it runs").
  const tourRequested = params.get('tour') === '1'
  const [tourEnded, setTourEnded] = useState(false)
  const dropTourRequest = useCallback(() => {
    setParams(
      (current) => {
        const rest = new URLSearchParams(current)
        rest.delete('tour')
        return rest
      },
      { replace: true },
    )
  }, [setParams])

  // A 401 means the session ended: refresh it, and Home shows the welcome view.
  const onSignedOut = useCallback(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const controller = new AbortController()
    getHome(lang, controller.signal)
      .then((home) => setResult({ attempt, home }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof SignInRequiredError) onSignedOut()
        else {
          setResult({ attempt, error: true })
          dropTourRequest()
        }
      })
    return () => controller.abort()
    // user.ageGroup: reload when the profile (or the question below) changes the range.
  }, [lang, attempt, user.ageGroup, onSignedOut, dropTourRequest])

  const saveAge = async (ageGroup: AgeGroup) => {
    try {
      const profile = await updateProfile({ ageGroup })
      // The new range re-runs the load above.
      setUser({ ...user, ageGroup: profile.ageGroup })
      return true
    } catch (err) {
      if (err instanceof ProfileError && err.status === 401) onSignedOut()
      return false
    }
  }

  const endTour = () => {
    setTourEnded(true)
    dropTourRequest()
    markTourDone()
      .then((profile) => setUser({ ...user, tourDoneAt: profile.tourDoneAt }))
      .catch(() => {
        // Not saved: the tour shows again on the next visit, which is acceptable.
      })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.start-suggestion__action')?.focus())
  }

  if (!current) return <StartSkeleton nickname={user.nickname} />
  if ('error' in current) return <StartError nickname={user.nickname} onRetry={() => setAttempt((n) => n + 1)} />
  if (!current.home.ageGroup) return <StartAgeQuestion nickname={user.nickname} onPick={saveAge} />
  // Automatic once per visit while not done; on request any time (a new request after the end runs it again).
  const showTour = tourRequested || (!tourEnded && user.tourDoneAt === null)
  return (
    <>
      <StartSuggestion nickname={user.nickname} suggestion={current.home.suggestion} />
      {showTour && <ProductTour onEnd={endTour} />}
    </>
  )
}

function Greeting({ nickname }: { nickname: string }) {
  const { t } = useI18n()
  return <h1 className="title start-page__greeting">{t('start.greeting', { name: nickname })}</h1>
}

function LookAround() {
  const { t } = useI18n()
  return (
    <p className="start-page__links" data-tour="explore">
      {t('start.lookAround')} <Link to="/case-studies">{t('nav.cases')}</Link>
      <span aria-hidden="true"> · </span>
      <Link to="/chemistry-lab">{t('nav.lab')}</Link>
    </p>
  )
}

function StartSkeleton({ nickname }: { nickname?: string }) {
  const { t } = useI18n()
  return (
    <>
      {nickname && <Greeting nickname={nickname} />}
      <p className="visually-hidden" role="status">
        {t('start.loading')}
      </p>
      <div className="card start-suggestion start-suggestion--skeleton" aria-hidden="true">
        <span className="skeleton start-suggestion__cover" />
        <div className="start-suggestion__body">
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--line" />
        </div>
      </div>
    </>
  )
}

function StartError({ nickname, onRetry }: { nickname: string; onRetry: () => void }) {
  const { t } = useI18n()
  return (
    <>
      <Greeting nickname={nickname} />
      <Callout tone="warn" title={t('start.error')}>
        <Button className="btn--small" onClick={onRetry}>
          {t('start.retry')}
        </Button>
      </Callout>
      <LookAround />
    </>
  )
}

export function StartWelcome() {
  const { t } = useI18n()
  const next = new URLSearchParams({ next: '/' })
  return (
    <section className="start-welcome">
      <h1 className="title start-welcome__title">{t('start.welcomeTitle')}</h1>
      <p className="start-welcome__body">{t('start.welcomeBody')}</p>
      <div className="start-welcome__actions">
        <Link className="btn btn--pop" to={`/sign-in?mode=sign-up&${next}`}>
          {t('start.createAccount')}
        </Link>
        <span className="start-welcome__sign-in">
          {t('start.haveAccount')} <Link to={`/sign-in?${next}`}>{t('start.signIn')}</Link>
        </span>
      </div>
      <LookAround />
    </section>
  )
}

type StartAgeQuestionProps = { nickname: string; onPick: (ageGroup: AgeGroup) => Promise<boolean> }

export function StartAgeQuestion({ nickname, onPick }: StartAgeQuestionProps) {
  const { t } = useI18n()
  const [pending, setPending] = useState<AgeGroup | null>(null)
  const [failed, setFailed] = useState(false)

  const pick = async (ageGroup: AgeGroup) => {
    if (pending) return
    setPending(ageGroup)
    setFailed(false)
    const saved = await onPick(ageGroup)
    setPending(null)
    if (!saved) setFailed(true)
  }

  return (
    <>
      <Greeting nickname={nickname} />
      <section className="start-age" aria-labelledby="start-age-question" aria-busy={pending !== null}>
        <p id="start-age-question" className="start-age__question">
          {t('start.askAge')}
        </p>
        <div className="start-age__choices" role="group" aria-labelledby="start-age-question">
          {AGE_GROUPS.map((ageGroup) => (
            <Button
              key={ageGroup}
              className="start-age__choice"
              disabled={pending !== null}
              onClick={() => void pick(ageGroup)}
            >
              {t(ageButtonKeys[ageGroup])}
            </Button>
          ))}
        </div>
        <div aria-live="polite">{failed && <p className="field__error">{t('start.ageSaveError')}</p>}</div>
      </section>
      <LookAround />
    </>
  )
}

const ACTION_KEYS: Record<HomeSuggestion['status'], MessageKey> = {
  not_started: 'start.start',
  in_progress: 'start.continue',
  finished: 'start.again',
}

type StartSuggestionProps = { nickname: string; suggestion: HomeSuggestion | null }

export function StartSuggestion({ nickname, suggestion }: StartSuggestionProps) {
  const { t } = useI18n()
  const [coverFailed, setCoverFailed] = useState(false)

  if (!suggestion) {
    return (
      <>
        <Greeting nickname={nickname} />
        <p className="start-page__lead">{t('start.empty')}</p>
        <LookAround />
      </>
    )
  }

  const showCover = suggestion.coverImageUrl !== null && !coverFailed
  return (
    <>
      <Greeting nickname={nickname} />
      <p className="start-page__lead">{t('start.lead')}</p>
      <Card className={`start-suggestion ${showCover ? '' : 'start-suggestion--no-cover'}`.trim()} data-tour="suggestion">
        {showCover && (
          <div className="start-suggestion__cover">
            {/* Decorative: the title next to it names the item. */}
            <img src={suggestion.coverImageUrl ?? undefined} alt="" onError={() => setCoverFailed(true)} />
          </div>
        )}
        <div className="start-suggestion__body">
          <p className="eyebrow start-suggestion__kind">{t(suggestion.kind === 'experiment' ? 'nav.lab' : 'nav.cases')}</p>
          <h2 className="start-suggestion__title">{suggestion.title}</h2>
          <p className="start-suggestion__meta">
            <span className={`start-suggestion__dot start-suggestion__dot--${suggestion.difficulty}`} aria-hidden="true" />
            {t(difficultyLabelKeys[suggestion.difficulty])} · {t('cases.minutes', { n: suggestion.estimatedMinutes })}
            {suggestion.needsAdult && <> · {t('start.needsAdult')}</>}
          </p>
          {suggestion.status !== 'finished' && (
            <p className="start-suggestion__stars" data-tour="stars">
              {t('start.stars', {
                stars: suggestion.kind === 'experiment' ? STAR_VALUES.firstExperiment : STAR_VALUES.firstCase,
                clean: STAR_VALUES.clean,
              })}
            </p>
          )}
          {!suggestion.matchesAgeGroup && <p className="start-suggestion__note">{t('start.mismatch')}</p>}
          <Link className="btn btn--pop start-suggestion__action" to={suggestionPath(suggestion)}>
            {t(ACTION_KEYS[suggestion.status])}
          </Link>
        </div>
      </Card>
      <LookAround />
    </>
  )
}
