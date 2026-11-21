import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { fetchPractice, SignInRequiredError } from '../api/practice'
import { type PracticeList } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth, useSession } from '../auth/useSession'
import { CaseStudyCardSkeleton } from '../components/cases'
import { PageShell } from '../components/layout'
import { PracticeCard } from '../components/practice/PracticeCard'
import {
  filterPractice,
  parsePracticeTab,
  practiceTabs,
  practiceTabSearch,
  type PracticeTab,
} from '../components/practice/practiceDisplay'
import { Button, Callout } from '../components/ui'
import { useI18n, type MessageKey } from '../i18n'

const SKELETON_COUNT = 3

const tabLabels: Record<PracticeTab, MessageKey> = {
  all: 'practiceList.tabAll',
  in_progress: 'practiceList.tabInProgress',
  finished: 'practiceList.tabFinished',
}

const emptyTabMessages: Record<Exclude<PracticeTab, 'all'>, MessageKey> = {
  in_progress: 'practiceList.emptyInProgress',
  finished: 'practiceList.emptyFinished',
}

type LoadResult = { key: string; data: PracticeList } | { key: string; error: string }

/** The empty page frame, shown while the session loads. */
function PracticeFrame({ children }: { children?: ReactNode }) {
  return (
    <PageShell activeNavId="practice">
      <main className="home-body">
        <div className="page-container practice">{children}</div>
      </main>
    </PageShell>
  )
}

/** `/practice`: the student's started and finished cases. Needs an account. */
export function PracticeListPage() {
  return (
    <RequireSession loading={<PracticeFrame />}>
      <PracticeContent />
    </RequireSession>
  )
}

function PracticeContent() {
  const { t, lang } = useI18n()
  const session = useSession()
  const { refresh } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const tab = parsePracticeTab(new URLSearchParams(location.search).get('status'))
  const tabRefs = useRef<Partial<Record<PracticeTab, HTMLButtonElement | null>>>({})

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const requestKey = `${lang}:${attempt}`
  const current = result?.key === requestKey ? result : null
  const data = current && 'data' in current ? current.data : null

  useEffect(() => {
    const controller = new AbortController()
    const key = `${lang}:${attempt}`
    fetchPractice(lang, controller.signal)
      .then((list) => setResult({ key, data: list }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        // The session ended elsewhere: refreshing turns it signed out, and RequireSession redirects.
        if (err instanceof SignInRequiredError) {
          void refresh()
          return
        }
        console.error(err)
        setResult({ key, error: err instanceof Error ? err.message : 'Unknown error' })
      })
    return () => controller.abort()
  }, [lang, attempt, refresh])

  useEffect(() => {
    const previous = document.title
    document.title = `${t('practiceList.docTitle')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  const selectTab = (next: PracticeTab) => {
    navigate({ search: practiceTabSearch(next) }, { replace: true })
  }

  // Arrow keys move between tabs (WAI-ARIA tabs pattern, automatic activation).
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = practiceTabs.indexOf(tab)
    let next: number | null = null
    if (event.key === 'ArrowRight') next = (index + 1) % practiceTabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + practiceTabs.length) % practiceTabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = practiceTabs.length - 1
    if (next === null) return
    event.preventDefault()
    const nextTab = practiceTabs[next]
    selectTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  const nickname = session.status === 'signed-in' ? session.user.nickname : ''
  const counts = data?.counts
  const countFor = (key: PracticeTab) =>
    !counts ? 0 : key === 'all' ? counts.all : key === 'in_progress' ? counts.inProgress : counts.finished
  const shown = data ? filterPractice(data.items, tab) : []

  return (
    <PracticeFrame>
      <header className="page-head">
        <h1 className="title page-head__title">{t('practiceList.title', { nickname })}</h1>
        <p className="subtitle">{t('practiceList.subtitle')}</p>
      </header>

      {!current && (
        <>
          <p className="visually-hidden" role="status">
            {t('practiceList.loading')}
          </p>
          <div className="case-grid" aria-busy="true">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
              <CaseStudyCardSkeleton key={i} />
            ))}
          </div>
        </>
      )}

      {current && 'error' in current && (
        <div className="page-state">
          <Callout tone="warn" title={t('practiceList.errorTitle')}>
            <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
              {t('practiceList.retry')}
            </Button>
          </Callout>
        </div>
      )}

      {data && data.counts.all === 0 && (
        <div className="card practice__empty">
          <h2 className="practice__empty-title">{t('practiceList.emptyTitle')}</h2>
          <p>{t('practiceList.emptyBody')}</p>
          <Link className="btn btn--pop" to="/case-studies">
            {t('practiceList.browse')}
          </Link>
        </div>
      )}

      {data && data.counts.all > 0 && (
        <>
          <div className="practice__tabs" role="tablist" aria-label={t('practiceList.tabs')}>
            {practiceTabs.map((key) => {
              const selected = key === tab
              return (
                <button
                  key={key}
                  ref={(el) => {
                    tabRefs.current[key] = el
                  }}
                  type="button"
                  role="tab"
                  id={`practice-tab-${key}`}
                  aria-selected={selected}
                  aria-controls="practice-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`practice__tab ${selected ? 'is-active' : ''}`.trim()}
                  onClick={() => selectTab(key)}
                  onKeyDown={onTabKeyDown}
                >
                  {t(tabLabels[key])}
                  <span className="practice__tab-count">{countFor(key)}</span>
                </button>
              )
            })}
          </div>

          <div id="practice-panel" role="tabpanel" aria-labelledby={`practice-tab-${tab}`}>
            {shown.length > 0 ? (
              <ul className="case-grid">
                {shown.map((item) => (
                  <li key={item.caseStudy.id}>
                    <PracticeCard item={item} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="page-state page-state--message">
                {tab !== 'all' && t(emptyTabMessages[tab])}
              </p>
            )}
          </div>

          <p className="practice__footer">
            {t('practiceList.footer')}{' '}
            <Link className="btn btn--ghost" to="/case-studies">
              {t('practiceList.browse')}
            </Link>
          </p>
        </>
      )}
    </PracticeFrame>
  )
}
