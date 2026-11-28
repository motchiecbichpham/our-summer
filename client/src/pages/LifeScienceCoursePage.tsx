import { Link } from 'react-router'
import { PageShell } from '../components/layout'
import { LIFE_PATH } from '../components/life'
import { useI18n } from '../i18n'

/** A course's page: a placeholder until the course detail spec is written (spec §2). */
export function LifeScienceCoursePage() {
  const { t } = useI18n()
  return (
    <PageShell activeNavId="life">
      <main className="home-body">
        <div className="page-container page-state page-state--message">
          <h1 className="title">{t('caseStudy.comingSoon')}</h1>
          <p>
            <Link to={LIFE_PATH}>{t('life.backToList')}</Link>
          </p>
        </div>
      </main>
    </PageShell>
  )
}
