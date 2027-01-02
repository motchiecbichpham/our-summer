import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { NotFoundError } from '../api/caseStudies'
import { SignInRequiredError, startPractice } from '../api/practice'
import { fetchSession } from '../api/simulation'
import { type PracticeSession } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { Mission } from '../components/simulation/Mission'
import { useI18n } from '../i18n'
import { CASES_PATH } from '../lib/paths'

export function PracticePage() {
  const { t } = useI18n()
  const { slug = '' } = useParams()
  return (
    <RequireSession
      loading={
        <PageShell activeNavId="cases" frame="full">
          <main className="home-body">
            <div className="page-container page-state page-state--message" aria-busy="true">
              <p role="status">{t('session.loading')}</p>
            </div>
          </main>
        </PageShell>
      }
    >
      <MissionLoader key={slug} slug={slug} />
    </RequireSession>
  )
}

type Load =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; session: PracticeSession }

function MissionLoader({ slug }: { slug: string }) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const again = params.has('again')
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    ;(async () => {
      try {
        await startPractice(slug, controller.signal)
        const session = await fetchSession(slug, lang, controller.signal)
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

  const caseName = load.status === 'ready' ? load.session.caseStudy.name : null
  useEffect(() => {
    if (!caseName) return
    const previous = document.title
    document.title = `${t('sim.docTitle', { name: caseName })} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [caseName, t])

  const clearAgain = useCallback(() => setParams({}, { replace: true }), [setParams])

  if (load.status === 'ready' && load.session.goal.length > 0) {
    return (
      <PageShell activeNavId="cases" frame="bare">
        <main className="mission-page">
          <Mission key={`${slug}:${load.session.progress.attempt}`} session={load.session} again={again} onAgainHandled={clearAgain} />
        </main>
      </PageShell>
    )
  }

  return (
    <PageShell activeNavId="cases" frame="full">
      <main className="home-body">
        <div className="page-container page-state page-state--message" aria-busy={load.status === 'loading'}>
          {load.status === 'loading' && <p role="status">{t('sim.loading')}</p>}
          {load.status === 'not-found' && (
            <p>
              {t('detail.notFound')} <Link to="/case-studies">{t('detail.back')}</Link>
            </p>
          )}
          {load.status === 'error' && (
            <>
              <p>{t('sim.errorTitle')}</p>
              <button type="button" className="btn btn--ghost" onClick={() => {
                  setLoad({ status: 'loading' })
                  setAttempt((n) => n + 1)
                }}>
                {t('sim.retry')}
              </button>
            </>
          )}
          {load.status === 'ready' && (
            <>
              <h1 className="title">{t('practice.title')}</h1>
              <p className="subtitle">{t('practice.body')}</p>
              <p>
                <Link to={CASES_PATH}>{t('detail.back')}</Link>
                {' · '}
                <Link to={`/case-studies/${slug}`}>{t('signin.backToCase')}</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}
