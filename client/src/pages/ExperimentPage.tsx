import { forwardRef, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router'
import { NotFoundError } from '../api/caseStudies'
import { fetchExperiment } from '../api/experiments'
import { type ExperimentDetail } from '../api/types'
import { useGatedStart } from '../auth/useGatedStart'
import { SignInGate } from '../components/auth/SignInGate'
import { ageGroupLabelKeys, difficultyLabelKeys } from '../components/caseStudies/caseStudyDisplay'
import { StorySection } from '../components/caseStudies/detail/StorySection'
import { DetailCta, StickyCtaBar } from '../components/detail/DetailCta'
import { DetailHeader } from '../components/detail/DetailHeader'
import { useInView } from '../components/detail/useInView'
import { LAB_PATH } from '../components/lab'
import { AnswerReveal } from '../components/lab/detail/AnswerReveal'
import { PredictionCard } from '../components/lab/learning/PredictionCard'
import { RecallCard } from '../components/lab/learning/RecallCard'
import { skippedToday } from '../components/lab/learning/learningDisplay'
import { MaterialsList } from '../components/lab/detail/MaterialsList'
import { SafetyCallout } from '../components/lab/detail/SafetyCallout'
import { StepList } from '../components/lab/detail/StepList'
import { labCtaLabelKey, topics } from '../components/lab/labDisplay'
import { PageShell } from '../components/layout'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'
import { experimentProofKeys, learnerLine } from '../components/detail/detailText'
import { experimentPath, labPracticePath } from '../lib/paths'
import { type FromListState } from './CaseStudyPage'

type LoadResult =
  | { key: string; data: ExperimentDetail }
  | { key: string; notFound: true }
  | { key: string; error: string }

export function ExperimentPage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const location = useLocation()
  const listSearch = (location.state as FromListState | null)?.listSearch ?? ''

  const [attempt, setAttempt] = useState(0)
  const [guessGate, setGuessGate] = useState(false)
  const [result, setResult] = useState<LoadResult | null>(null)
  const requestKey = `${slug}:${lang}:${attempt}`
  const current = result?.key === requestKey ? result : null
  const experiment = current && 'data' in current ? current.data : null

  useEffect(() => {
    const controller = new AbortController()
    const key = `${slug}:${lang}:${attempt}`
    fetchExperiment(slug, lang, controller.signal)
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
    if (!experiment) return
    const previous = document.title
    document.title = `${experiment.name} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [experiment])

  const { ref: ctaRef, inView: ctaInView } = useInView<HTMLDivElement>(experiment)
  const gated = useGatedStart(
    experiment?.myStatus === 'finished' ? `${labPracticePath(slug)}?again=1` : labPracticePath(slug),
  )
  if (gated.redirect) return <Navigate to={gated.redirect} />

  const myStatus = gated.signedIn ? (experiment?.myStatus ?? null) : null
  const label = t(labCtaLabelKey(myStatus))
  const variant = myStatus === 'finished' ? 'ghost' : 'pop'

  return (
    <PageShell activeNavId="lab">
      <main className="home-body">
        <div className="page-container case-detail experiment">
          <Link className="case-detail__back" to={`${LAB_PATH}${listSearch}`}>
            <span aria-hidden="true">← </span>
            {t('lab.backToList')}
          </Link>

          {!current && (
            <div className="case-detail__skeleton" aria-busy="true">
              <p className="visually-hidden" role="status">
                {t('experiment.loading')}
              </p>
              <span className="skeleton case-detail__skeleton-cover" />
              <span className="skeleton case-detail__skeleton-title" />
              <span className="skeleton case-detail__skeleton-line" />
              <span className="skeleton case-detail__skeleton-line" />
            </div>
          )}

          {current && 'notFound' in current && (
            <p className="page-state page-state--message">
              {t('experiment.notFound')} <Link to={LAB_PATH}>{t('lab.backToList')}</Link>
            </p>
          )}

          {current && 'error' in current && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('experiment.errorBody')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('cases.retry')}
                </Button>
              </Callout>
            </div>
          )}

          {experiment && (
            <>
              <div className="case-detail__layout">
                <ExperimentHeader experiment={experiment} />

                <aside className="case-detail__aside">
                  <ExperimentCta
                    ref={ctaRef}
                    experiment={experiment}
                    label={label}
                    variant={variant}
                    onStart={gated.start}
                  />
                </aside>

                <div className="case-detail__main">
                  {experiment.materials.length > 0 && (
                    <StorySection title={t('experiment.needs')}>
                      <MaterialsList materials={experiment.materials} />
                    </StorySection>
                  )}

                  <SafetyCallout notes={experiment.safety} needsAdult={experiment.needsAdult} />

                  {experiment.steps.length > 0 && (
                    <StorySection title={t('experiment.steps')}>
                      <StepList steps={experiment.steps} />
                    </StorySection>
                  )}

                  <LearningSections
                    key={`${experiment.slug}:${lang}`}
                    experiment={experiment}
                    signedIn={gated.signedIn}
                    finished={myStatus === 'finished'}
                    onSignIn={() => setGuessGate(true)}
                  />

                  <StorySection title={t('experiment.tryFirst')}>
                    <div className="case-mission">
                      <p className="case-mission__text">{t('experiment.tryFirstText')}</p>
                      <Button variant={variant} onClick={gated.start}>
                        {label}
                      </Button>
                    </div>
                  </StorySection>
                </div>
              </div>

              <StickyCtaBar
                visible={!ctaInView}
                name={experiment.name}
                label={label}
                variant={variant}
                onStart={gated.start}
              />
              <SignInGate
                open={guessGate}
                onClose={() => setGuessGate(false)}
                next={experimentPath(slug)}
                title={t('labGate.title')}
                body={t('labGate.body')}
              />
              <SignInGate
                open={gated.gateOpen}
                onClose={gated.closeGate}
                next={labPracticePath(slug)}
                title={t('labGate.title')}
                body={t('labGate.body')}
              />
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

function ExperimentHeader({ experiment }: { experiment: ExperimentDetail }) {
  const { t, lang } = useI18n()
  const topic = topics[experiment.topic]
  const steps = experiment.steps.length
  const stepsKey = new Intl.PluralRules(lang).select(steps) === 'one' ? 'lab.steps_one' : 'lab.steps_other'
  return (
    <DetailHeader
      name={experiment.name}
      cover={experiment.coverImage}
      pill={{ tone: topic.tone, label: t(topic.labelKey) }}
      meta={[
        t('cases.minutes', { n: experiment.estimatedMinutes }),
        t(stepsKey, { count: steps }),
        t(ageGroupLabelKeys[experiment.ageGroup]),
        t(difficultyLabelKeys[experiment.difficulty]),
      ].join(' · ')}
    >
      <p className="experiment__lead">{experiment.shortDescription}</p>
    </DetailHeader>
  )
}

type ExperimentCtaProps = {
  experiment: ExperimentDetail
  label: string
  variant: 'pop' | 'ghost'
  onStart: () => void
}

const ExperimentCta = forwardRef<HTMLDivElement, ExperimentCtaProps>(function ExperimentCta(
  { experiment, label, variant, onStart },
  ref,
) {
  const { t, lang } = useI18n()
  const count = experiment.materials.length
  const materialsKey =
    new Intl.PluralRules(lang).select(count) === 'one' ? 'labCta.materials_one' : 'labCta.materials_other'
  const proof = learnerLine(experiment.learnerCount, experimentProofKeys)
  return (
    <DetailCta
      ref={ref}
      eyebrow={t('labCta.eyebrow')}
      lead={t('labCta.lead')}
      facts={[
        { icon: '⏱', text: t('cta.minutes', { n: experiment.estimatedMinutes }) },
        { icon: '●', text: t(materialsKey, { n: count }) },
        { icon: '✦', text: t('labCta.kitchen') },
      ]}
      proof={t(proof.key, proof.n === undefined ? undefined : { n: new Intl.NumberFormat(lang).format(proof.n) })}
      label={label}
      variant={variant}
      reassure={t('cta.reassure')}
      onStart={onStart}
    />
  )
})

type LearningSectionsProps = {
  experiment: ExperimentDetail
  signedIn: boolean
  finished: boolean
  onSignIn: () => void
}

/** "Remember it?" when a round is due, then "What happens and why" (docs/specs/lab-learning-loop.md, 4.1 and 4.4). */
function LearningSections({ experiment, signedIn, finished, onSignIn }: LearningSectionsProps) {
  const { recall, prediction } = experiment
  // Checked: the result stays on screen. Skipped: the card goes until tomorrow. Either way the answer opens.
  const [recallState, setRecallState] = useState<'waiting' | 'checked' | 'skipped'>(() =>
    recall && signedIn && !skippedToday(experiment.slug, recall.round, new Date()) ? 'waiting' : 'skipped',
  )

  if (!prediction) {
    return <AnswerReveal phenomenon={experiment.phenomenon} startOpen={finished} />
  }
  return (
    <>
      {recall && recallState !== 'skipped' && (
        <RecallCard
          slug={experiment.slug}
          recall={recall}
          onChecked={() => setRecallState('checked')}
          onSkipped={() => setRecallState('skipped')}
        />
      )}
      <PredictionCard
        slug={experiment.slug}
        prediction={prediction}
        phenomenon={experiment.phenomenon}
        signedIn={signedIn}
        folded={recallState === 'waiting'}
        onSignIn={onSignIn}
      />
    </>
  )
}
