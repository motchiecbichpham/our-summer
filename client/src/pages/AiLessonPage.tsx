import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { fetchAiLesson, postAiPrediction } from '../api/aiBasics'
import { NotFoundError } from '../api/caseStudies'
import { type AiLessonDetail, type ContentLang } from '../api/types'
import { useGatedStart } from '../auth/useGatedStart'
import { DueRecall, ReplayRecap, type RecapOpen } from '../components/aiBasics/AiLessonRecall'
import { aiCtaKey, aiModes, aiSkipKey } from '../components/aiBasics/aiDisplay'
import { SignInGate } from '../components/auth/SignInGate'
import { StorySection, StoryText } from '../components/caseStudies/detail/StorySection'
import { skippedToday } from '../components/lab/learning/learningDisplay'
import { PredictionCard, type GuessAnswer } from '../components/lab/learning/PredictionCard'
import { PageShell } from '../components/layout'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'
import { AI_BASICS_PATH, aiLessonPath, aiPlayPath } from '../lib/paths'

type LoadResult = { key: string; data: AiLessonDetail } | { key: string; notFound: true } | { key: string; error: true }

/** `/ai-basics/:slug`: the hook, the guess, the big idea, "Remember it?" and the way into the activity. */
export function AiLessonPage() {
  const { slug = '' } = useParams()
  const { t, lang } = useI18n()
  const [attempt, setAttempt] = useState(0)
  const [guessGate, setGuessGate] = useState(false)
  // The lesson whose recap is open: kept here, so a language change reloads the lesson and reopens it (E-6).
  const [recapOpenFor, setRecapOpenFor] = useState<string | null>(null)
  const recapOpen: RecapOpen = { open: recapOpenFor === slug, setOpen: (open) => setRecapOpenFor(open ? slug : null) }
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
    <PageShell activeNavId="ai">
      <main className="home-body">
        <div className="page-container ai-lesson">
          <Link className="case-detail__back" to={AI_BASICS_PATH}>
            <span aria-hidden="true">← </span>
            {t('ai.lesson.back')}
          </Link>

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
              <header className="ai-lesson__head">
                <p className="ai-lesson__meta">
                  {t('ai.lesson.of', { n: lesson.number, total: lesson.total })} · {t(aiModes[lesson.mode].labelKey)} ·{' '}
                  {t('cases.minutes', { n: lesson.minutes })}
                </p>
                <h1 className="title ai-lesson__title">
                  <span className="ai-lesson__emoji" aria-hidden="true">
                    {aiModes[lesson.mode].emoji}{' '}
                  </span>
                  {lesson.title}
                </h1>
                <p className="ai-lesson__summary">{lesson.summary}</p>
              </header>

              <Callout tone="insight" title={t('ai.lesson.hook')}>
                <StoryText text={lesson.hook} />
              </Callout>

              <div className="ai-lesson__start">
                {lesson.hasActivity ? (
                  <Button variant={status === 'finished' ? 'ghost' : 'pop'} onClick={gated.start}>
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
                recapOpen={recapOpen}
                onSignIn={() => setGuessGate(true)}
              />

              {lesson.next && (
                <p className="ai-lesson__next">
                  <Link to={aiLessonPath(lesson.next.slug)}>
                    {t('ai.lesson.next', { title: lesson.next.title })} <span aria-hidden="true">→</span>
                  </Link>
                </p>
              )}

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
  recapOpen: RecapOpen
  onSignIn: () => void
}

/**
 * "Remember it?" when a round is due, the guess, then the big idea: folded until the lesson is finished or the guess
 * is locked, so the guess isn't spoiled (docs/specs/ai-basics.md, 4). A due round can be done through Pin's recap, and a
 * finished lesson with no round due offers it again (docs/specs/ai-lesson-recap.md).
 */
function LessonLearning({ lesson, signedIn, finished, recapOpen, onSignIn }: LessonLearningProps) {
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
        <DueRecall
          lesson={lesson}
          recall={recall}
          skipKey={skipKey}
          recapOpen={recapOpen}
          onChecked={() => setRecallState('checked')}
          onSkipped={() => setRecallState('skipped')}
        />
      )}
      {!recall && signedIn && finished && lesson.recap && lesson.replay && (
        <ReplayRecap lesson={lesson} recap={lesson.recap} replay={lesson.replay} recapOpen={recapOpen} />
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
        <StorySection title={t('ai.lesson.bigIdea')}>
          {finished ? <StoryText text={lesson.bigIdea} /> : <p>{t('ai.lesson.bigIdeaFolded')}</p>}
        </StorySection>
      )}
    </>
  )
}
