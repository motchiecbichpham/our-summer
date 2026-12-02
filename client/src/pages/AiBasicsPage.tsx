import { useEffect, useState } from 'react'
import { fetchAiLessons } from '../api/aiBasics'
import { type AiLessonSummary } from '../api/types'
import { useSession } from '../auth/useSession'
import { AiLessonCard } from '../components/aiBasics/AiLessonCard'
import { aiListProgress } from '../components/aiBasics/aiDisplay'
import { PageShell } from '../components/layout'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'

type Load = { key: string; lessons: AiLessonSummary[] } | { key: string; error: true }

const SKELETONS = 6

/** `/ai-basics`: the 9 lessons in order, with the student's progress (docs/specs/ai-basics.md, 4). */
export function AiBasicsPage() {
  const { t, lang } = useI18n()
  const session = useSession()
  const user = session.status === 'signed-in' ? session.user : null
  const [attempt, setAttempt] = useState(0)
  const [load, setLoad] = useState<Load | null>(null)
  const key = `${lang}:${user?.id ?? session.status}:${attempt}`
  const current = load?.key === key ? load : null

  useEffect(() => {
    const controller = new AbortController()
    fetchAiLessons(lang, controller.signal)
      .then((list) => setLoad({ key, lessons: list.data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setLoad({ key, error: true })
      })
    return () => controller.abort()
  }, [lang, key])

  useEffect(() => {
    const previous = document.title
    document.title = `${t('nav.ai')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  const lessons = current && 'lessons' in current ? current.lessons : null
  const progress = lessons ? aiListProgress(lessons) : null

  return (
    <PageShell activeNavId="ai">
      <main className="home-body">
        <div className="page-container ai-basics">
          <header className="page-head ai-basics__head">
            <p className="eyebrow">{t('nav.ai')}</p>
            <h1 className="title page-head__title">{t('ai.list.heading')}</h1>
            <p className="ai-basics__lead">{t('ai.list.lead')}</p>
            {progress &&
              (user ? (
                <div className="ai-basics__progress">
                  <p>{t('ai.list.progress', { n: progress.finished, total: progress.total })}</p>
                  <div
                    className="ai-basics__meter"
                    role="progressbar"
                    aria-label={t('ai.list.progressLabel')}
                    aria-valuemin={0}
                    aria-valuemax={progress.total}
                    aria-valuenow={progress.finished}
                  >
                    <span style={{ width: `${progress.total ? (progress.finished / progress.total) * 100 : 0}%` }} />
                  </div>
                </div>
              ) : (
                <p className="ai-basics__signed-out">{t('ai.list.signIn')}</p>
              ))}
          </header>

          {!current && (
            <ul className="ai-basics__list" aria-busy="true">
              <li className="visually-hidden" role="status">
                {t('ai.list.loading')}
              </li>
              {Array.from({ length: SKELETONS }, (_, i) => (
                <li key={i} className="ai-lesson-card card ai-lesson-card--skeleton" aria-hidden="true">
                  <span className="skeleton ai-lesson-card__cover" />
                  <span className="ai-lesson-card__body">
                    <span className="skeleton ai-lesson-card__skeleton-title" />
                    <span className="skeleton ai-lesson-card__skeleton-line" />
                  </span>
                </li>
              ))}
            </ul>
          )}

          {current && 'error' in current && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('ai.list.error')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('cases.retry')}
                </Button>
              </Callout>
            </div>
          )}

          {lessons && (
            <ol className="ai-basics__list">
              {lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <AiLessonCard lesson={lesson} />
                </li>
              ))}
            </ol>
          )}
        </div>
      </main>
    </PageShell>
  )
}
