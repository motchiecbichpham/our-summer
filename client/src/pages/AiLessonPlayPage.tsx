import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { fetchAiLesson, fetchAiSession, startAiLesson } from '../api/aiBasics'
import { NotFoundError } from '../api/caseStudies'
import { SignInRequiredError } from '../api/practice'
import { type AiSession, type AiWhatIfView, type ContentLang } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { AiPlay } from '../components/aiBasics/AiPlay'
import { AiWhatIf } from '../components/aiBasics/AiWhatIf'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'
import { AI_BASICS_PATH, aiLessonPath } from '../lib/paths'

/** `/ai-basics/:slug/play`: an AI lesson's activity, or "Coming soon" for a lesson without one. */
export function AiLessonPlayPage() {
  const { t } = useI18n()
  const { slug = '' } = useParams()
  return (
    <RequireSession
      loading={
        <PageShell activeNavId="ai" sideNav={false}>
          <main className="home-body">
            <div className="page-container page-state page-state--message" aria-busy="true">
              <p role="status">{t('session.loading')}</p>
            </div>
          </main>
        </PageShell>
      }
    >
      <PlayLoader key={slug} slug={slug} />
    </RequireSession>
  )
}

type Load = { status: 'loading' } | { status: 'error' } | { status: 'not-found' } | { status: 'coming-soon' } | { status: 'ready'; session: AiSession }

function PlayLoader({ slug }: { slug: string }) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const again = params.has('again')
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [whatIf, setWhatIf] = useState<{ view: AiWhatIfView; guess: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    ;(async () => {
      try {
        await startAiLesson(slug, controller.signal)
        const session = await fetchAiSession(slug, lang, controller.signal)
        setLoad({ status: 'ready', session })
      } catch (err) {
        if (controller.signal.aborted) return
        // A lesson without an activity has no session (BR-5).
        if (err instanceof NotFoundError) setLoad({ status: (await hasLesson(slug, lang, controller.signal)) ? 'coming-soon' : 'not-found' })
        else if (err instanceof SignInRequiredError) void refresh()
        else {
          console.error(err)
          setLoad({ status: 'error' })
        }
      }
    })()
    return () => controller.abort()
  }, [slug, lang, attempt, refresh])

  const title = load.status === 'ready' ? load.session.lesson.title : null
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [title])

  const clearAgain = useCallback(() => setParams({}, { replace: true }), [setParams])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lesson, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    setLoad({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  if (load.status === 'ready') {
    const { session } = load
    return (
      <PageShell activeNavId="ai" sideNav={false}>
        <main className="mission-page">
          {whatIf ? (
            <AiWhatIf
              key={`what-if:${whatIf.view.id}`}
              slug={slug}
              activity={session.activity}
              whatIf={whatIf.view}
              guess={whatIf.guess}
              onExit={exitWhatIf}
            />
          ) : (
            <AiPlay
              key={`${slug}:${session.progress.attempt}`}
              session={session}
              again={again}
              onAgainHandled={clearAgain}
              onWhatIf={(view, guess) => setWhatIf({ view, guess })}
            />
          )}
        </main>
      </PageShell>
    )
  }

  return (
    <PageShell activeNavId="ai" sideNav={false}>
      <main className="home-body">
        <div className="page-container page-state page-state--message" aria-busy={load.status === 'loading'}>
          {load.status === 'loading' && <p role="status">{t('ai.play.loading')}</p>}
          {load.status === 'not-found' && (
            <p>
              {t('ai.lesson.notFound')} <Link to={AI_BASICS_PATH}>{t('ai.lesson.back')}</Link>
            </p>
          )}
          {load.status === 'error' && (
            <>
              <p>{t('ai.play.error')}</p>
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
          {load.status === 'coming-soon' && (
            <>
              <h1 className="title">{t('caseStudy.comingSoon')}</h1>
              <p>
                <Link to={aiLessonPath(slug)}>{t('ai.play.backToLesson')}</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

/** Whether the lesson exists at all, to tell "Coming soon" from "not found". */
const hasLesson = (slug: string, lang: ContentLang, signal: AbortSignal): Promise<boolean> =>
  fetchAiLesson(slug, lang, signal).then(
    () => true,
    () => false,
  )
