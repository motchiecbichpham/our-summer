import { Link, useParams } from 'react-router'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'

/** Placeholder until the case study detail page is built. */
export function CaseStudyPage() {
  const { slug } = useParams()
  const { t } = useI18n()

  return (
    <PageShell activeNavId="cases">
      <main className="home-body">
        <div className="page-container page-state page-state--message">
          <h1 className="title">{t('caseStudy.comingSoon')}</h1>
          <p className="subtitle">
            {t('caseStudy.notBuilt', { slug: slug ?? '' })}
          </p>
          <p>
            <Link to="/">{t('caseStudy.backToList')}</Link>
          </p>
        </div>
      </main>
    </PageShell>
  )
}
