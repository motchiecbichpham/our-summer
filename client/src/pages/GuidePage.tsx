import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { RequireSession } from '../auth/RequireSession'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'
import { practicePath } from '../lib/safeNext'

/** `/case-studies/:slug/guide`: a placeholder until the guide spec is built. Needs an account. */
export function GuidePage() {
  const { t } = useI18n()
  const { slug = '' } = useParams()
  useEffect(() => {
    const previous = document.title
    document.title = `${t('guide.docTitle')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])
  return (
    <RequireSession loading={<PageShell activeNavId="practice" sideNav={false}>{null}</PageShell>}>
      <PageShell activeNavId="practice" sideNav={false}>
        <main className="home-body">
          <div className="page-container page-state page-state--message">
            <h1 className="title">{t('guide.title')}</h1>
            <p>
              <Link to={practicePath(slug)}>{t('guide.back')}</Link>
            </p>
          </div>
        </main>
      </PageShell>
    </RequireSession>
  )
}
