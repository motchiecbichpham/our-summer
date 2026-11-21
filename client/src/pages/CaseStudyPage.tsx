import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { NotFoundError, fetchCaseStudy } from '../api/caseStudies'
import { type CaseStudyDetail } from '../api/types'
import { useSession } from '../auth/useSession'
import { SignInGate } from '../components/auth/SignInGate'
import { ageGroupLabelKeys, difficultyLabelKeys, domains } from '../components/cases/caseStudyDisplay'
import { CharacterCard } from '../components/cases/detail/CharacterCard'
import { DeviceExplorer } from '../components/cases/detail/DeviceExplorer'
import { MissionCta, StickyCtaBar } from '../components/cases/detail/MissionCta'
import { ctaLabelKey } from '../components/practice/practiceDisplay'
import { StorySection, StoryText } from '../components/cases/detail/StorySection'
import { PageShell } from '../components/layout'
import { Button, Callout, Pill } from '../components/ui'
import { useI18n } from '../i18n'
import { practiceAgainPath, practicePath } from '../lib/safeNext'

/** Result of the latest finished request, tagged with the slug/language/attempt it was for. */
type LoadResult =
  | { key: string; data: CaseStudyDetail }
  | { key: string; notFound: true }
  | { key: string; error: string }

/** Router state passed by the list's cards, so "back" keeps the search and filters. */
export type FromListState = { listSearch?: string }

/** The case study detail page: the whole story, the devices in 3D and the mission CTA. */
export function CaseStudyPage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const session = useSession()
  const listSearch = (location.state as FromListState | null)?.listSearch ?? ''

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const [gateOpen, setGateOpen] = useState(false)
  const [ctaInView, setCtaInView] = useState(true)
  const ctaRef = useRef<HTMLDivElement>(null)
  const requestKey = `${slug}:${lang}:${attempt}`
  const current = result?.key === requestKey ? result : null
  const caseStudy = current && 'data' in current ? current.data : null

  useEffect(() => {
    const controller = new AbortController()
    const key = `${slug}:${lang}:${attempt}`
    fetchCaseStudy(slug, lang, controller.signal)
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof NotFoundError) {
          setResult({ key, notFound: true })
          return
        }
        console.error(err)
        setResult({ key, error: err instanceof Error ? err.message : 'Unknown error' })
      })
    return () => controller.abort()
  }, [slug, lang, attempt])

  useEffect(() => {
    if (!caseStudy) return
    const previous = document.title
    document.title = `${caseStudy.name} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [caseStudy])

  // Show the sticky bottom bar (small screens) once the side bar card has scrolled away.
  useEffect(() => {
    const cta = ctaRef.current
    if (!cta) return
    const observer = new IntersectionObserver(([entry]) => setCtaInView(entry.isIntersecting))
    observer.observe(cta)
    return () => observer.disconnect()
  }, [caseStudy])

  // A click while the session is still loading waits for the answer instead of opening the gate by mistake.
  const [startPending, setStartPending] = useState(false)
  if (startPending && session.status === 'signed-out') {
    setStartPending(false)
    setGateOpen(true)
  }
  if (startPending && session.status === 'signed-in') return <Navigate to={practicePath(slug)} />

  // Start, Continue or Practice again, depending on the signed-in student's progress.
  const startKey = ctaLabelKey(session.status === 'signed-in' ? (caseStudy?.myStatus ?? null) : null)

  const start = () => {
    if (session.status === 'signed-in') {
      navigate(caseStudy?.myStatus === 'finished' ? practiceAgainPath(slug) : practicePath(slug))
    }
    else if (session.status === 'signed-out') setGateOpen(true)
    else setStartPending(true)
  }

  return (
    <PageShell activeNavId="cases">
      <main className="home-body">
        <div className="page-container case-detail">
          <Link className="case-detail__back" to={`/case-studies${listSearch}`}>
            {t('detail.back')}
          </Link>

          {!current && (
            <div className="case-detail__skeleton" aria-busy="true">
              <p className="visually-hidden" role="status">
                {t('detail.loading')}
              </p>
              <span className="skeleton case-detail__skeleton-cover" />
              <span className="skeleton case-detail__skeleton-title" />
              <span className="skeleton case-detail__skeleton-line" />
              <span className="skeleton case-detail__skeleton-line" />
            </div>
          )}

          {current && 'notFound' in current && (
            <p className="page-state page-state--message">
              {t('detail.notFound')} <Link to="/case-studies">{t('detail.back')}</Link>
            </p>
          )}

          {current && 'error' in current && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('detail.errorBody')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('cases.retry')}
                </Button>
              </Callout>
            </div>
          )}

          {caseStudy && (
            <>
              <div className="case-detail__layout">
                <header className="case-detail__head">
                  <CaseCover key={caseStudy.slug} caseStudy={caseStudy} />
                  <p className="case-detail__meta">
                    {caseStudy.locationName} · {t('cases.minutes', { n: caseStudy.estimatedMinutes })} ·{' '}
                    {t(ageGroupLabelKeys[caseStudy.ageGroup])} · {t(difficultyLabelKeys[caseStudy.difficulty])}
                  </p>
                  <h1 className="title case-detail__title">{caseStudy.name}</h1>
                  {caseStudy.kit && (
                    <p className="case-detail__kit">
                      {t('cases.kit', { name: `${caseStudy.kit.maker} ${caseStudy.kit.name}` })}
                    </p>
                  )}
                </header>

                <aside className="case-detail__aside">
                  <MissionCta ref={ctaRef} caseStudy={caseStudy} label={t(startKey)} onStart={start} />
                </aside>

                <div className="case-detail__main">
                  <StorySection title={t('detail.place')} text={caseStudy.story.setting} />

                  {caseStudy.characters.length > 0 && (
                    <StorySection title={t('detail.people')}>
                      <ul className="character-list">
                        {caseStudy.characters.map((c) => (
                          <CharacterCard key={c.name} character={c} />
                        ))}
                      </ul>
                    </StorySection>
                  )}

                  <StorySection title={t('detail.problem')} text={caseStudy.story.problem} />

                  <section className="case-section">
                    <Callout tone="warn" title={t('detail.stakes')}>
                      <StoryText text={caseStudy.story.stakes} />
                    </Callout>
                  </section>

                  {caseStudy.story.realWorldNote && (
                    <section className="case-section">
                      <Callout tone="insight" title={t('detail.realWorld')}>
                        <StoryText text={caseStudy.story.realWorldNote} />
                      </Callout>
                    </section>
                  )}

                  <StorySection title={t('detail.devices')}>
                    <p className="case-section__intro">{t('detail.devicesIntro')}</p>
                    <DeviceExplorer
                      devices={caseStudy.devices}
                      kitSlug={caseStudy.kit?.slug ?? null}
                      kitName={caseStudy.kit ? `${caseStudy.kit.maker} ${caseStudy.kit.name}` : null}
                    />
                  </StorySection>

                  <StorySection title={t('detail.mission')}>
                    <div className="case-mission">
                      <p className="case-mission__text">{caseStudy.mission}</p>
                      <Button variant="pop" onClick={start}>
                        {t(startKey)}
                      </Button>
                    </div>
                  </StorySection>
                </div>
              </div>

              <StickyCtaBar visible={!ctaInView} name={caseStudy.name} label={t(startKey)} onStart={start} />
              <SignInGate open={gateOpen} onClose={() => setGateOpen(false)} next={practicePath(slug)} />
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

function CaseCover({ caseStudy }: { caseStudy: CaseStudyDetail }) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const domain = domains[caseStudy.domain]
  return (
    <div className="case-detail__cover">
      {failed ? (
        <div className="case-card__fallback" aria-hidden="true">
          {caseStudy.name.charAt(0)}
        </div>
      ) : (
        <img src={caseStudy.coverImage.url} alt={caseStudy.coverImage.alt} onError={() => setFailed(true)} />
      )}
      <span className="case-card__domain">
        <Pill kind="label" tone={domain.tone}>
          {t(domain.labelKey)}
        </Pill>
      </span>
    </div>
  )
}
