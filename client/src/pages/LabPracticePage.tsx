import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { NotFoundError } from '../api/caseStudies'
import { fetchLabSession, startLab } from '../api/labPractice'
import { SignInRequiredError } from '../api/practice'
import { type LabSession, type WhatIfView } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { LabPractice } from '../components/lab/practice/LabPractice'
import { whatIfRules } from '../components/lab/practice/labBench'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'
import { experimentPath } from '../lib/paths'

/** `/chemistry-lab/:slug/practice`: the virtual lab, or "Coming soon" for an experiment without one. */
export function LabPracticePage() {
  const { t } = useI18n()
  const { slug = '' } = useParams()
  return (
    <RequireSession
      loading={
        <PageShell activeNavId="lab" sideNav={false}>
          <main className="home-body">
            <div className="page-container page-state page-state--message" aria-busy="true">
              <p role="status">{t('session.loading')}</p>
            </div>
          </main>
        </PageShell>
      }
    >
      <LabLoader key={slug} slug={slug} />
    </RequireSession>
  )
}

type Load = { status: 'loading' } | { status: 'error' } | { status: 'not-found' } | { status: 'ready'; session: LabSession }

function LabLoader({ slug }: { slug: string }) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const again = params.has('again')
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [whatIf, setWhatIf] = useState<{ view: WhatIfView; guess: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    ;(async () => {
      try {
        await startLab(slug, controller.signal)
        const session = await fetchLabSession(slug, lang, controller.signal)
        setLoad({ status: 'ready', session })
      } catch (err) {
        if (controller.signal.aborted) return
        if (err instanceof NotFoundError) setLoad({ status: 'not-found' })
        else if (err instanceof SignInRequiredError) void refresh()
        else {
          console.error(err)
          setLoad({ status: 'error' })
        }
      }
    })()
    return () => controller.abort()
  }, [slug, lang, attempt, refresh])

  const name = load.status === 'ready' ? load.session.experiment.name : null
  useEffect(() => {
    if (!name) return
    const previous = document.title
    document.title = `${t('labPractice.docTitle', { name })} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [name, t])

  const clearAgain = useCallback(() => setParams({}, { replace: true }), [setParams])
  // Built once per What if: the bench's 3D scene is made again whenever its session changes.
  const changedSession = useMemo(
    () => (load.status === 'ready' && whatIf ? whatIfSession(load.session, whatIf.view) : null),
    [load, whatIf],
  )
  const exitWhatIf = useCallback(() => {
    // Back to the finished lab, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    setLoad({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  if (load.status === 'ready' && load.session.goal.length > 0 && whatIf && changedSession) {
    const { session } = load
    const removed = [...whatIf.view.remove, ...whatIf.view.swap.map((x) => x.from)].map(
      (item) => session.items.find((i) => i.slug === item)?.name ?? item,
    )
    return (
      <PageShell activeNavId="lab" sideNav={false}>
        <main className="mission-page">
          <LabPractice
            key={`${slug}:what-if:${whatIf.view.id}`}
            session={changedSession}
            again={false}
            onAgainHandled={clearAgain}
            whatIf={{
              ...whatIf,
              removed,
              onExit: exitWhatIf,
            }}
          />
        </main>
      </PageShell>
    )
  }

  if (load.status === 'ready' && load.session.goal.length > 0) {
    return (
      <PageShell activeNavId="lab" sideNav={false}>
        <main className="mission-page">
          <LabPractice
            key={`${slug}:${load.session.progress.attempt}`}
            session={load.session}
            again={again}
            onAgainHandled={clearAgain}
            onWhatIf={(view, guess) => setWhatIf({ view, guess })}
          />
        </main>
      </PageShell>
    )
  }

  return (
    <PageShell activeNavId="lab" sideNav={false}>
      <main className="home-body">
        <div className="page-container page-state page-state--message" aria-busy={load.status === 'loading'}>
          {load.status === 'loading' && <p role="status">{t('labPractice.loading')}</p>}
          {load.status === 'not-found' && (
            <p>
              {t('experiment.notFound')} <Link to="/chemistry-lab">{t('lab.backToList')}</Link>
            </p>
          )}
          {load.status === 'error' && (
            <>
              <p>{t('labPractice.errorTitle')}</p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setLoad({ status: 'loading' })
                  setAttempt((n) => n + 1)
                }}
              >
                {t('sim.retry')}
              </button>
            </>
          )}
          {load.status === 'ready' && (
            <>
              <h1 className="title">{t('caseStudy.comingSoon')}</h1>
              <p>
                <Link to={experimentPath(slug)}>{t('signin.backToExperiment')}</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

/** A What if's session: the changed rules on a fresh bench, with nothing of the real attempt. */
function whatIfSession(session: LabSession, view: WhatIfView): LabSession {
  return {
    ...whatIfRules(session, view),
    progress: { ...session.progress, bench: null, activeSeconds: 0, mistakes: 0, attemptFinishedAt: null },
  }
}
