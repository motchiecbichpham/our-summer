import { forwardRef, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router'
import { NotFoundError, fetchCaseStudy } from '../api/caseStudies'
import { type CaseStudyDetail } from '../api/types'
import { useGatedStart } from '../auth/useGatedStart'
import { SignInGate } from '../components/auth/SignInGate'
import { ageGroupLabelKeys, difficultyLabelKeys, domains } from '../components/caseStudies/caseStudyDisplay'
import { CharacterCard } from '../components/caseStudies/detail/CharacterCard'
import { DeviceExplorer } from '../components/caseStudies/detail/DeviceExplorer'
import { ctaLabelKey } from '../components/practice/practiceDisplay'
import { StorySection, StoryText } from '../components/caseStudies/detail/StorySection'
import { DetailCta, StickyCtaBar } from '../components/detail/DetailCta'
import { DetailHeader } from '../components/detail/DetailHeader'
import { useInView } from '../components/detail/useInView'
import { PageShell } from '../components/layout'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'
import { learnerLine } from '../components/detail/detailText'
import { practiceAgainPath, practicePath } from '../lib/paths'

type LoadResult =
  | { key: string; data: CaseStudyDetail }
  | { key: string; notFound: true }
  | { key: string; error: string }

export type FromListState = { listSearch?: string }

export function CaseStudyPage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const location = useLocation()
  const listSearch = (location.state as FromListState | null)?.listSearch ?? ''

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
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

  const { ref: ctaRef, inView: ctaInView } = useInView<HTMLDivElement>(caseStudy)
  const gated = useGatedStart(caseStudy?.myStatus === 'finished' ? practiceAgainPath(slug) : practicePath(slug))
  if (gated.redirect) return <Navigate to={gated.redirect} />

  const startKey = ctaLabelKey(gated.signedIn ? (caseStudy?.myStatus ?? null) : null)
  const start = gated.start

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
                <DetailHeader
                  name={caseStudy.name}
                  cover={caseStudy.coverImage}
                  pill={{ tone: domains[caseStudy.domain].tone, label: t(domains[caseStudy.domain].labelKey) }}
                  meta={[
                    caseStudy.locationName,
                    t('cases.minutes', { n: caseStudy.estimatedMinutes }),
                    t(ageGroupLabelKeys[caseStudy.ageGroup]),
                    t(difficultyLabelKeys[caseStudy.difficulty]),
                  ].join(' · ')}
                >
                  {caseStudy.kit && (
                    <p className="case-detail__kit">
                      {t('cases.kit', { name: `${caseStudy.kit.maker} ${caseStudy.kit.name}` })}
                    </p>
                  )}
                </DetailHeader>

                <aside className="case-detail__aside">
                  <CaseCta ref={ctaRef} caseStudy={caseStudy} label={t(startKey)} onStart={start} />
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
              <SignInGate
                open={gated.gateOpen}
                onClose={gated.closeGate}
                next={practicePath(slug)}
                title={t('gate.title')}
                body={t('gate.body')}
              />
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

type CaseCtaProps = { caseStudy: CaseStudyDetail; label: string; onStart: () => void }

const CaseCta = forwardRef<HTMLDivElement, CaseCtaProps>(function CaseCta({ caseStudy, label, onStart }, ref) {
  const { t, lang } = useI18n()
  const count = caseStudy.devices.length
  const devicesKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'cta.devices_one' : 'cta.devices_other'
  const proof = learnerLine(caseStudy.learnerCount)
  return (
    <DetailCta
      ref={ref}
      eyebrow={t('cta.eyebrow')}
      lead={caseStudy.mission}
      facts={[
        { icon: '⏱', text: t('cta.minutes', { n: caseStudy.estimatedMinutes }) },
        { icon: '◆', text: t(devicesKey, { n: count }) },
        { icon: '✦', text: t('cta.noCode') },
      ]}
      proof={t(proof.key, proof.n === undefined ? undefined : { n: new Intl.NumberFormat(lang).format(proof.n) })}
      label={label}
      reassure={t('cta.reassure')}
      onStart={onStart}
    />
  )
})
