import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { NotFoundError } from '../api/caseStudies'
import { SignInRequiredError, startPractice } from '../api/practice'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'

/** `/case-studies/:slug/practice`: a placeholder that records the start. Needs an account. */
export function PracticePage() {
  const { t } = useI18n()
  return (
    <RequireSession
      loading={
        <PageShell activeNavId="practice">
          <main className="home-body">
            <div className="page-container page-state page-state--message" aria-busy="true">
              <p role="status">{t('session.loading')}</p>
            </div>
          </main>
        </PageShell>
      }
    >
      <PracticePlaceholder />
    </RequireSession>
  )
}

function PracticePlaceholder() {
  const { slug = '' } = useParams()
  const { t } = useI18n()
  const { refresh } = useAuth()
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null)

  // Opening the practice starts the case (or moves it to the top of Practice). A failure is only logged:
  // the placeholder still shows, and the next visit tries again.
  useEffect(() => {
    const controller = new AbortController()
    startPractice(slug, controller.signal).catch((err: unknown) => {
      if (controller.signal.aborted) return
      if (err instanceof NotFoundError) setNotFoundSlug(slug)
      else if (err instanceof SignInRequiredError) void refresh()
      else console.error(err)
    })
    return () => controller.abort()
  }, [slug, refresh])

  return (
    <PageShell activeNavId="practice">
      <main className="home-body">
        <div className="page-container page-state page-state--message">
          {notFoundSlug === slug ? (
            <p>
              {t('detail.notFound')} <Link to="/case-studies">{t('detail.back')}</Link>
            </p>
          ) : (
            <>
              <h1 className="title">{t('practice.title')}</h1>
              <p className="subtitle">{t('practice.body')}</p>
              <p>
                <Link to="/practice">{t('practice.back')}</Link>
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
