import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getHome } from '../api/home'
import { SignInRequiredError } from '../api/practice'
import { markTourDone, ProfileError, updateProfile } from '../api/profile'
import { type AgeGroup, type HomeResponse, type HomeSuggestion, type PublicUser } from '../api/types'
import { useAuth, useSession } from '../auth/useSession'
import { difficultyLabelKeys, difficultyTones } from '../components/caseStudies/caseStudyDisplay'
import { Pin, PinSays, Scene } from '../components/brand'
import { PageShell } from '../components/layout'
import { AccountDeletedNotice } from '../components/profile/AccountDeletedNotice'
import { STAR_VALUES } from '../components/stars/starRules'
import { SubjectCards } from '../components/start/SubjectCards'
import { ProductTour } from '../components/tour/ProductTour'
import { Button, Callout, Pill } from '../components/ui'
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

  if (session.status === 'signed-out') {
    return (
      <PageShell activeNavId="home" frame="full" scene="welcome">
        <main className="home-body">
          <AccountDeletedNotice />
          <div className="page-container welcome-page">
            <StartWelcome />
          </div>
        </main>
      </PageShell>
    )
  }
  const user = session.status === 'signed-in' ? session.user : null
  return (
    <PageShell activeNavId="home" title={user && <Greeting nickname={user.nickname} />}>
      <main className="home-body">
        <div className="page-container start-page">{user ? <StartSignedIn user={user} /> : <StartSkeleton />}</div>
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
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.start-mission__action')?.focus())
  }

  if (!current) return <StartSkeleton />
  if ('error' in current) return <StartError onRetry={() => setAttempt((n) => n + 1)} />
  if (!current.home.ageGroup) return <StartAgeQuestion onPick={saveAge} />
  // Automatic once per visit while not done; on request any time (a new request after the end runs it again).
  const showTour = tourRequested || (!tourEnded && user.tourDoneAt === null)
  return (
    <>
      <StartSuggestion suggestion={current.home.suggestion} />
      {showTour && <ProductTour onEnd={endTour} />}
    </>
  )
}

export function Greeting({ nickname }: { nickname: string }) {
  const { t } = useI18n()
  return (
    <>
      <h1 className="title start-page__greeting">{t('start.greeting', { name: nickname })}</h1>
      <p className="topbar__sub">{t('start.sub')}</p>
    </>
  )
}

function Explore() {
  const { t } = useI18n()
  return (
    <section className="start-explore" data-tour="explore" aria-labelledby="start-explore-title">
      <h2 id="start-explore-title" className="eyebrow">
        {t('start.explore')}
      </h2>
      <SubjectCards variant="tall" />
    </section>
  )
}

function StartSkeleton() {
  const { t } = useI18n()
  return (
    <>
      <p className="visually-hidden" role="status">
        {t('start.loading')}
      </p>
      <span className="skeleton start-mission__skeleton" aria-hidden="true" />
    </>
  )
}

function StartError({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n()
  return (
    <>
      <Callout tone="warn" title={t('start.error')}>
        <Button className="btn--small" onClick={onRetry}>
          {t('start.retry')}
        </Button>
      </Callout>
      <Explore />
    </>
  )
}

export function StartWelcome() {
  const { t } = useI18n()
  const next = new URLSearchParams({ next: '/' })
  return (
    <>
      <div className="welcome">
        <section className="welcome__card">
          <h1 className="welcome__title">{t('start.welcomeTitle')}</h1>
          <p className="welcome__body">{t('start.welcomeBody')}</p>
          <div className="welcome__actions">
            <Link className="btn btn--pop btn--big" to={`/sign-in?mode=sign-up&${next}`}>
              {t('start.createAccount')}
            </Link>
            <Link className="btn btn--ghost btn--big" to={`/sign-in?${next}`}>
              {t('start.haveAccount')}
            </Link>
          </div>
        </section>
        <div className="welcome__pin">
          <p className="bubble">{t('start.pinHi')}</p>
          <Pin />
        </div>
      </div>
      <SubjectCards variant="row" />
    </>
  )
}

type StartAgeQuestionProps = { onPick: (ageGroup: AgeGroup) => Promise<boolean> }

export function StartAgeQuestion({ onPick }: StartAgeQuestionProps) {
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
      <section className="card start-age" aria-labelledby="start-age-question" aria-busy={pending !== null}>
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
      <Explore />
    </>
  )
}

const ACTION_KEYS: Record<HomeSuggestion['status'], MessageKey> = {
  not_started: 'start.start',
  in_progress: 'start.continue',
  finished: 'start.again',
}

type StartSuggestionProps = { suggestion: HomeSuggestion | null }

/** Today's mission: the one suggestion, on a scene with its cover and Pin, then the three subjects. */
export function StartSuggestion({ suggestion }: StartSuggestionProps) {
  const { t } = useI18n()
  const [coverFailed, setCoverFailed] = useState(false)

  if (!suggestion) {
    return (
      <>
        <PinSays>{t('start.empty')}</PinSays>
        <Explore />
      </>
    )
  }

  const showCover = suggestion.coverImageUrl !== null && !coverFailed
  return (
    <>
      <Scene name="home" className="start-mission">
        <section className="start-mission__card" data-tour="suggestion" aria-labelledby="start-mission-title">
          <p className="start-mission__kind">{t('start.today')}</p>
          <h2 id="start-mission-title" className="title">
            {suggestion.title}
          </h2>
          <p className="start-mission__facts">
            <Pill tone={suggestion.kind === 'experiment' ? 'violet' : 'blue'}>
              {t(suggestion.kind === 'experiment' ? 'nav.lab' : 'nav.cases')}
            </Pill>
            <Pill tone={difficultyTones[suggestion.difficulty]}>{t(difficultyLabelKeys[suggestion.difficulty])}</Pill>
            <Pill tone="blue">{t('cases.minutes', { n: suggestion.estimatedMinutes })}</Pill>
            {suggestion.needsAdult && <Pill tone="red">{t('start.needsAdult')}</Pill>}
          </p>
          {suggestion.status !== 'finished' && (
            <p className="start-mission__stars" data-tour="stars">
              {t('start.stars', {
                stars: suggestion.kind === 'experiment' ? STAR_VALUES.firstExperiment : STAR_VALUES.firstCase,
                clean: STAR_VALUES.clean,
              })}
            </p>
          )}
          {!suggestion.matchesAgeGroup && <p className="start-mission__note">{t('start.mismatch')}</p>}
          <Link className="btn btn--pop btn--big start-mission__action" to={suggestionPath(suggestion)}>
            {t(ACTION_KEYS[suggestion.status])}
          </Link>
        </section>
        {showCover && (
          // Decorative: the title next to it names the item.
          <img
            className="start-mission__cover"
            src={suggestion.coverImageUrl ?? undefined}
            alt=""
            onError={() => setCoverFailed(true)}
          />
        )}
        <div className="start-mission__pin">
          <p className="bubble">{t('start.pinPick')}</p>
          <Pin />
        </div>
      </Scene>
      <Explore />
    </>
  )
}
