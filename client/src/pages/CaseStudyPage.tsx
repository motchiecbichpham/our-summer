import { Link, useParams } from 'react-router'
import { PageShell } from '../components/layout'

/** Placeholder until the case study detail page is built. */
export function CaseStudyPage() {
  const { slug } = useParams()

  return (
    <PageShell activeNavId="cases">
      <main className="home-body">
        <div className="page-container page-state page-state--message">
          <h1 className="title">Coming soon</h1>
          <p className="subtitle">
            The page for <strong>{slug}</strong> isn't built yet.
          </p>
          <p>
            <Link to="/">← All case studies</Link>
          </p>
        </div>
      </main>
    </PageShell>
  )
}
