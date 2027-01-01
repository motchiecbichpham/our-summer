import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { fetchAiLesson, postAiPrediction, postAiRecall } from '../api/aiBasics'
import { NotFoundError } from '../api/caseStudies'
import { type AiLessonDetail, type ContentLang } from '../api/types'
import { useGatedStart } from '../auth/useGatedStart'
import { aiCtaKey, aiModeLook, aiModes, aiSkipKey } from '../components/aiBasics/aiDisplay'
import { LessonGuide } from '../components/aiBasics/LessonGuide'
import { SignInGate } from '../components/auth/SignInGate'
import { StoryText } from '../components/caseStudies/detail/StorySection'
import { skippedToday } from '../components/lab/learning/learningDisplay'
import { PredictionCard, type GuessAnswer } from '../components/lab/learning/PredictionCard'
import { RecallCard } from '../components/lab/learning/RecallCard'
import { Pin, PinSays, Scene } from '../components/brand'
import { PageShell } from '../components/layout'
import { Button, Callout, FactTiles, Icon, Pill } from '../components/ui'
import { useI18n } from '../i18n'
import { ageLongLabel } from '../lib/ageGroups'
import { AI_BASICS_PATH, aiLessonPath, aiLevelPath, aiPlayPath, aiPracticePath } from '../lib/paths'

type LoadResult = { key: string; data: AiLessonDetail } | { key: string; notFound: true } | { key: string; error: true }

/** `/ai-basics/:slug`: the hook, the guess, the big idea, "Remember it?" and the way into the activity. */
export function AiLessonPage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const [attempt, setAttempt] = useState(0)
  const [guessGate, setGuessGate] = useState(false)
  const [result, setResult] = useState<LoadResult | null>(null)
  const requestKey = `${slug}:${lang}:${attempt}`
  const current = result?.key === requestKey ? result : null
  const lesson = current && 'data' in current ? current.data : null

  useEffect(() => {
    const controller = new AbortController()
    const key = `${slug}:${lang}:${attempt}`
    fetchAiLesson(slug, lang, controller.signal)
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof NotFoundError) setResult({ key, notFound: true })
        else {
          console.error(err)
          setResult({ key, error: true })
        }
      })
    return () => controller.abort()
  }, [slug, lang, attempt])

  useEffect(() => {
    if (!lesson) return
    const previous = document.title
    document.title = `${lesson.title} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [lesson])

  const gated = useGatedStart(lesson?.status === 'finished' ? `${aiPlayPath(slug)}?again=1` : aiPlayPath(slug))
  if (gated.redirect) return <Navigate to={gated.redirect} />
  const status = gated.signedIn ? (lesson?.status ?? null) : null

  return (
    <PageShell activeNavId="ai" back={{ to: lesson ? aiLevelPath(lesson.level) : AI_BASICS_PATH, label: t('ai.lesson.back') }}>
      <main className="home-body">
        <div className="page-container ai-lesson">
          {!current && (
            <div className="case-detail__skeleton" aria-busy="true">
              <p className="visually-hidden" role="status">
                {t('ai.lesson.loading')}
              </p>
              <span className="skeleton case-detail__skeleton-title" />
              <span className="skeleton case-detail__skeleton-line" />
              <span className="skeleton case-detail__skeleton-line" />
            </div>
          )}

          {current && 'notFound' in current && (
            <p className="page-state page-state--message">
              {t('ai.lesson.notFound')} <Link to={AI_BASICS_PATH}>{t('ai.lesson.back')}</Link>
            </p>
          )}

          {current && 'error' in current && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('ai.lesson.error')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('cases.retry')}
                </Button>
              </Callout>
            </div>
          )}

          {lesson && (
            <>
              <div className="case-detail__layout">
                <header className="case-detail__head">
                  <Scene name="ai" className="ai-lesson__cover">
                    <Pin />
                  </Scene>
                  <p className="case-card__pills">
                    <Pill tone="blue">{ageLongLabel(t, lesson.level)}</Pill>
                    <Pill tone="violet">{t('ai.lesson.of', { n: lesson.number, total: lesson.total })}</Pill>
                  </p>
                  <h1 className="title case-detail__title">{lesson.title}</h1>
                  <p className="experiment__lead">{lesson.summary}</p>
                </header>

                <aside className="case-detail__aside">
                  <div className="mission-cta">
                    <FactTiles
                      facts={[
                        { icon: 'clock', tone: 'sky', text: t('cases.minutes', { n: lesson.minutes }) },
                        { ...aiModeLook[lesson.mode], text: t(aiModes[lesson.mode].labelKey) },
                      ]}
                    />
                    {lesson.hasActivity ? (
                      <Button
                        className="btn--big mission-cta__start"
                        variant={status === 'finished' ? 'ghost' : 'pop'}
                        onClick={gated.start}
                      >
                        {t(aiCtaKey(status))}
                      </Button>
                    ) : (
                      <p className="ai-lesson__soon">{t('caseStudy.comingSoon')}</p>
                    )}
                  </div>
                  <LessonLearning
                    key={`${lesson.slug}:${lang}`}
                    lesson={lesson}
                    signedIn={gated.signedIn}
                    finished={status === 'finished'}
                    onSignIn={() => setGuessGate(true)}
                  />
                </aside>

                <div className="case-detail__main">
                  <Callout tone="warn" title={t('ai.lesson.hook')} icon={<Icon name="bulb" size={24} stroke={2.5} />}>
                    <StoryText text={lesson.hook} />
                    <LessonGuide goal={lesson.goal} task={lesson.task} />
                  </Callout>
                  {lesson.workedExample && (
                    <Callout tone="tip" title={t('ai.worked.title')} icon={<Icon name="eye" size={24} stroke={2.5} />}>
                      <StoryText text={lesson.workedExample} />
                    </Callout>
                  )}
                  {status === 'finished' && (
                    <Callout tone="insight" title={t('ai.practice.title')} icon={<Icon name="pencil" size={24} stroke={2.5} />}>
                      <p>{t('ai.practice.lead')}</p>
                      <Link className="btn btn--pop" to={aiPracticePath(lesson.slug)}>
                        {t('ai.practice.cta')}
                      </Link>
                    </Callout>
                  )}
                  <Callout tone="plain" title={t('ai.mission.title')} icon={<Icon name="home" size={24} stroke={2.5} />}>
                    <StoryText text={lesson.mission} />
                  </Callout>
                  {lesson.next && (
                    <PinSays
                      action={
                        <Link className="btn btn--ghost" to={aiLessonPath(lesson.next.slug)}>
                          <Icon name="chevronRight" size={22} stroke={2.5} />
                          <span className="visually-hidden">{t('ai.lesson.next', { title: lesson.next.title })}</span>
                        </Link>
                      }
                    >
                      {t('ai.lesson.next', { title: lesson.next.title })}
                    </PinSays>
                  )}
                </div>
              </div>

              <SignInGate
                open={guessGate}
                onClose={() => setGuessGate(false)}
                next={aiLessonPath(slug)}
                title={t('ai.gate.title')}
                body={t('ai.gate.body')}
              />
              <SignInGate
                open={gated.gateOpen}
                onClose={gated.closeGate}
                next={aiPlayPath(slug)}
                title={t('ai.gate.title')}
                body={t('ai.gate.body')}
              />
            </>
          )}
        </div>
      </main>
    </PageShell>
  )
}

type LessonLearningProps = {
  lesson: AiLessonDetail
  signedIn: boolean
  finished: boolean
  onSignIn: () => void
}

/**
 * "Remember it?" when a round is due, the guess, then the big idea: folded until the lesson is finished or the guess
 * is locked, so the guess isn't spoiled (docs/specs/ai-basics.md, 4).
 */
function LessonLearning({ lesson, signedIn, finished, onSignIn }: LessonLearningProps) {
  const { t } = useI18n()
  const { recall, prediction } = lesson
  const skipKey = aiSkipKey(lesson.slug)
  const [recallState, setRecallState] = useState<'waiting' | 'checked' | 'skipped'>(() =>
    recall && signedIn && !skippedToday(skipKey, recall.round, new Date()) ? 'waiting' : 'skipped',
  )
  const submitGuess = async (optionId: string, lang: ContentLang): Promise<GuessAnswer> => {
    const result = await postAiPrediction(lesson.slug, optionId, lang)
    return { myGuess: result.myGuess, correctOptionId: result.correctOptionId, phenomenon: `${result.why}\n\n${lesson.bigIdea}` }
  }

  return (
    <>
      {recall && recallState !== 'skipped' && (
        <RecallCard
          slug={lesson.slug}
          recall={recall}
          skipKey={skipKey}
          submit={(round, answers, lang) => postAiRecall(lesson.slug, round, answers, lang)}
          onChecked={() => setRecallState('checked')}
          onSkipped={() => setRecallState('skipped')}
        />
      )}
      {prediction ? (
        <PredictionCard
          slug={lesson.slug}
          prediction={prediction}
          phenomenon={lesson.bigIdea}
          signedIn={signedIn}
          folded={recallState === 'waiting'}
          onSignIn={onSignIn}
          title={t('ai.lesson.bigIdea')}
          submit={submitGuess}
        />
      ) : (
        <Callout tone="insight" title={t('ai.lesson.bigIdea')} icon={<Icon name={finished ? 'sparkle' : 'lock'} size={24} stroke={2.5} />}>
          {finished ? <StoryText text={lesson.bigIdea} /> : <p>{t('ai.lesson.bigIdeaFolded')}</p>}
        </Callout>
      )}
    </>
  )
}
