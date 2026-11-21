import { Link, Navigate, useLocation, useParams } from 'react-router'
import { useSession } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'
import { signInPath } from '../lib/safeNext'

/** Placeholder for the practice. Signed-out students are sent to sign in first. */
export function PracticePage() {
  const { slug = '' } = useParams()
  const { t } = useI18n()
  const location = useLocation()
  const session = useSession()

  if (session.status === 'signed-out') return <Navigate to={signInPath(location.pathname)} replace />

  if (session.status === 'loading') {
    return (
      <PageShell activeNavId="cases">
        <main className="home-body">
          <div className="page-container page-state page-state--message" aria-busy="true">
            <p role="status">{t('session.loading')}</p>
          </div>
        </main>
      </PageShell>
    )
  }

  return (
    <PageShell activeNavId="cases">
      <main className="home-body">
        <div className="page-container page-state page-state--message">
          <h1 className="title">{t('practice.title')}</h1>
          <p className="subtitle">{t('practice.body')}</p>
          <p>
            <Link to={`/case-studies/${slug}`}>{t('signin.backToCase')}</Link>
          </p>
        </div>
      </main>
    </PageShell>
  )
}
