import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { AiNotStartedError } from '../../../api/aiBasics'
import { type AiRecap, type RecallAnswer, type RecallQuestion, type RecallResult, type RecapPose } from '../../../api/types'
import { useI18n } from '../../../i18n'
import type { CoachFigureState } from '../../../three/CoachFigure'
import { Button, Pill } from '../../ui'
import { markRecall } from './recapCheck'
import { RecapControls } from './RecapControls'
import { RecapQuestion } from './RecapQuestion'
import { RecapResults } from './RecapResults'
import { RecapScene } from './RecapScene'
import { answeredStops, captionAt, clampSeek, openStopAt, poseAt, type RecapAnswers } from './recapTimeline'
import { useRecapMedia } from './useRecapMedia'

const SEEK_STEP = 5

const FIGURE_POSE: Record<RecapPose, CoachFigureState> = { talk: 'talk', nod: 'nod', point: 'point', think: 'thinking' }

type Phase = 'play' | 'question' | 'sending' | 'results' | 'already-done' | 'send-error'

export type RecapPlayerProps = {
  lessonTitle: string
  recap: AiRecap
  /** The lesson's recall questions, in order: stop N asks question N. */
  questions: RecallQuestion[]
  /** A due round sends the answers here; null for a replay, which is marked on the device (FR-6). */
  submit: ((answers: RecallAnswer[]) => Promise<RecallResult>) | null
  startAt: number
  initialAnswers: RecapAnswers
  onAnswers: (answers: RecapAnswers) => void
  /** The round was sent and checked (or was already done): the answers kept on this device can go. */
  onSent: () => void
  onClose: () => void
  /** Media error: switch to the text form (null on a replay, which has none). */
  onAnswerAsText: (() => void) | null
}

/** Pin's recap (docs/specs/ai-lesson-recap.md, 3 and 4): narration, captions, 2 stops, then the results. */
export function RecapPlayer(props: RecapPlayerProps) {
  const { recap, questions, submit } = props
  const { t } = useI18n()
  const id = useId()
  const [answers, setAnswers] = useState<RecapAnswers>(props.initialAnswers)
  const [phase, setPhase] = useState<Phase>('play')
  const [result, setResult] = useState<RecallResult | null>(null)
  const [showCaptions, setShowCaptions] = useState(true)
  const [showTranscript, setShowTranscript] = useState(false)
  const root = useRef<HTMLElement>(null)
  // The Watch button that opened the player is gone: focus the player so its keys work at once.
  useEffect(() => {
    root.current?.focus({ preventScroll: true })
  }, [])
  const ids = questions.map((q) => q.id)
  const answered = answeredStops(ids, answers)

  const media = useRecapMedia(recap.captionsUrl, props.startAt, openStopAt(recap.stops, answered), () => setPhase('question'))
  const duration = media.audioDuration ?? recap.durationSeconds

  const finish = async (given: RecapAnswers) => {
    const list = ids.map((questionId) => ({ questionId, optionId: given[questionId] ?? '' }))
    if (!submit) {
      const replay = recap.replay ?? []
      setResult({ results: markRecall(replay, list), stars: null, nextDueAt: null })
      setPhase('results')
      return
    }
    setPhase('sending')
    try {
      setResult(await submit(list))
      setPhase('results')
      props.onSent()
    } catch (err) {
      if (err instanceof AiNotStartedError) {
        setPhase('already-done')
        props.onSent()
      } else {
        console.error(err)
        setPhase('send-error')
      }
    }
  }

  const onEnded = () => {
    if (answeredStops(ids, answers) < ids.length) setPhase('question')
    else void finish(answers)
  }

  const answer = (optionId: string) => {
    const question = questions[answered]
    if (!question) return
    const next = { ...answers, [question.id]: optionId }
    setAnswers(next)
    props.onAnswers(next)
    setPhase('play')
    media.play()
    // The card (and its focused button) goes: keep focus in the player so its keys still work.
    root.current?.focus()
  }

  const ready = media.status === 'ready' && phase === 'play'
  const toggle = () => (media.playing ? media.pause() : media.play())
  const seek = (target: number) => media.seek(clampSeek(target, recap.stops, answered, duration))

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!ready) return
    const target = e.target as HTMLElement
    const inField = !!target.closest('input, button, textarea, select')
    if (e.key === ' ' && !inField) {
      e.preventDefault()
      toggle()
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !target.closest('input')) {
      e.preventDefault()
      seek(media.time + (e.key === 'ArrowLeft' ? -SEEK_STEP : SEEK_STEP))
    } else if (e.key === 'c' || e.key === 'C') {
      setShowCaptions((on) => !on)
    }
  }

  const allRight = result?.results.every((r) => r.correct) ?? false
  const pose: CoachFigureState =
    phase === 'question' ? 'thinking' : phase === 'results' ? (allRight ? 'cheer' : 'nod') : media.playing ? FIGURE_POSE[poseAt(recap.cues, media.time)] : 'watching'
  const caption = showCaptions && phase === 'play' ? captionAt(media.captions, media.time) : null
  const question = phase === 'question' ? questions[answered] : undefined

  return (
    <section ref={root} tabIndex={-1} className="recap card" aria-labelledby={`${id}-title`} onKeyDown={onKeyDown}>
      <header className="recap__head">
        <h3 id={`${id}-title`} className="recap__title">
          {t('recap.title', { title: props.lessonTitle })}
        </h3>
        <Pill tone="violet">{t('recap.aiVoice')}</Pill>
        <button type="button" className="btn btn--tool recap__close" onClick={props.onClose} aria-label={t('recap.close')}>
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <audio src={recap.audioUrl} {...media.audioProps} onEnded={onEnded} />

      <RecapScene pose={pose} dimmed={phase === 'question' || media.status !== 'ready'}>
        {media.status === 'loading' && (
          <p className="recap-scene__state" role="status">
            {t('recap.loading')}
          </p>
        )}
        {media.status === 'error' && (
          <div className="recap-scene__state" role="alert">
            <p>{t('recap.error')}</p>
            {props.onAnswerAsText && (
              <Button variant="pop" onClick={props.onAnswerAsText}>
                {t('recap.answerText')}
              </Button>
            )}
          </div>
        )}
        {caption && (
          <p className="recap-scene__caption" aria-hidden="true">
            {caption.text}
          </p>
        )}
        {question && (
          <RecapQuestion
            key={question.id}
            question={question}
            number={answered + 1}
            total={questions.length}
            initial={answers[question.id] ?? null}
            onContinue={answer}
          />
        )}
      </RecapScene>

      {(phase === 'play' || phase === 'question') && media.status !== 'error' && (
        <RecapControls
          playing={media.playing}
          disabled={!ready}
          time={media.time}
          duration={duration}
          stops={recap.stops}
          answered={answered}
          captions={showCaptions}
          transcript={showTranscript}
          transcriptId={`${id}-transcript`}
          onToggle={toggle}
          onSeek={seek}
          onCaptions={() => setShowCaptions((on) => !on)}
          onTranscript={() => setShowTranscript((on) => !on)}
        />
      )}

      <div aria-live="polite">
        {phase === 'sending' && <p className="recap__status">{t('recap.checking')}</p>}
        {phase === 'already-done' && <p className="recap__status">{t('recap.alreadyDone')}</p>}
        {phase === 'send-error' && (
          <div className="recap__status" role="alert">
            <p className="recall__error">{t('recap.sendError')}</p>
            <Button variant="ghost" onClick={() => void finish(answers)}>
              {t('recap.retry')}
            </Button>
          </div>
        )}
      </div>
      {phase === 'results' && result && <RecapResults questions={questions} answers={answers} result={result} replay={!submit} />}

      {showTranscript && (
        <div id={`${id}-transcript`} className="recap__transcript">
          <h4 className="recap__transcript-title">{t('recap.transcript')}</h4>
          <p>{recap.transcript}</p>
        </div>
      )}
    </section>
  )
}
