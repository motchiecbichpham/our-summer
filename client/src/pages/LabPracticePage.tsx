import { Link, useParams } from 'react-router'
import { RequireSession } from '../auth/RequireSession'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'
import { experimentPath } from '../lib/safeNext'

export function LabPracticePage() {
  const { t } = useI18n()
  const { slug = '' } = useParams()
  return (
    <PageShell activeNavId="lab">
      <main className="home-body">
        <RequireSession
          loading={
            <div className="page-container page-state page-state--message" aria-busy="true">
              <p role="status">{t('session.loading')}</p>
            </div>
          }
        >
          <div className="page-container page-state page-state--message">
            <h1 className="title">{t('caseStudy.comingSoon')}</h1>
            <p>
              <Link to={experimentPath(slug)}>{t('signin.backToExperiment')}</Link>
            </p>
          </div>
        </RequireSession>
      </main>
    </PageShell>
  )
}
