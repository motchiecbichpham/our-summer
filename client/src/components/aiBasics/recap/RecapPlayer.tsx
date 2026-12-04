import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { RecallNotDueError } from '../../../api/aiBasics'
import { type AiRecap, type RecallQuestion } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { Button, Callout, Pill } from '../../ui'
import { RecapControls } from './RecapControls'
import { RecapQuestionCard } from './RecapQuestionCard'
import {
  atStop,
  captionAt,
  clampSeek,
  figureState,
  openStop,
  outcomeMarks,
  poseAt,
  type RecapAnswers,
  type RecapOutcome,
  resumeAt,
  SEEK_STEP,
} from './recapPlayer'
import { RecapResults } from './RecapResults'
import { RecapScene } from './RecapScene'
import { useRecapMedia } from './useRecapMedia'

export type RecapPlayerProps = {
  lessonTitle: string
  recap: AiRecap
  /** Stop N asks question N (FR-3). */
  questions: RecallQuestion[]
  /** The answers given so far, kept by the lesson page across a close or a language change. */
  answers: RecapAnswers
  onAnswer: (questionId: string, optionId: string) => void
  /** `resume`: reopened, so start at the last answered stop; `beginning`: restarted (a language change, E-6). */
  startFrom: 'beginning' | 'resume'
  /** Checks both answers at the end: the server for a due round, the device for a replay. */
  finish: (answers: RecapAnswers) => Promise<RecapOutcome>
  onFinished: (outcome: RecapOutcome) => void
  onClose: () => void
  /** The media failed: the text form takes over (E-1). */
  onTextInstead: () => void
}

type Phase = 'play' | 'stop' | 'sending' | 'results' | 'done-elsewhere' | 'send-error'

const typing = (el: HTMLElement) => !!el.closest('input[type="radio"], textarea')

/** Pin's recap (docs/specs/ai-lesson-recap.md, 4): narration, captions and Pin, stopping twice to ask. */
export function RecapPlayer(props: RecapPlayerProps) {
  const { lessonTitle, recap, questions, answers } = props
  const { t } = useI18n()
  const id = useId()
  const media = useRecapMedia(recap)
  const rootRef = useRef<HTMLElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const started = useRef(false)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [phase, setPhase] = useState<Phase>('play')
  const [audioFailed, setAudioFailed] = useState(false)
  const [captionsOn, setCaptionsOn] = useState(true)
  const [transcriptOn, setTranscriptOn] = useState(false)
  const [outcome, setOutcome] = useState<RecapOutcome | null>(null)

  const open = openStop(questions, answers, recap.stops)
  // The playback loop reads the open stop from here, so Continue can move it on before the next render.
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])

  const ready = media.status === 'ready' && !audioFailed
  const failed = media.status === 'error' || audioFailed

  useEffect(() => {
    rootRef.current?.focus()
  }, [])

  // Start once the media is in: at the beginning, or where a closed recap left off.
  useEffect(() => {
    const audio = audioRef.current
    if (media.status !== 'ready' || !audio || started.current) return
    started.current = true
    const at = props.startFrom === 'resume' ? resumeAt(recap.stops, openRef.current) : 0
    audio.currentTime = at
    audio.play().catch(() => {
      // Autoplay refused: the student presses play.
    })
  }, [media.status, props.startFrom, recap.stops])

  // While playing, follow the audio and pause at the open stop.
  useEffect(() => {
    if (!playing) return
    let frame = 0
    const tick = () => {
      const audio = audioRef.current
      if (!audio) return
      const stop = openRef.current
      if (stop !== null && atStop(audio.currentTime, recap.stops, stop)) {
        audio.pause()
        audio.currentTime = recap.stops[stop] as number
        setTime(audio.currentTime)
        setPhase('stop')
        return
      }
      setTime(audio.currentTime)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, recap.stops])

  const play = () => {
    audioRef.current?.play().catch(() => setAudioFailed(true))
  }

  const seekTo = (target: number) => {
    const audio = audioRef.current
    if (!audio) return
    const at = clampSeek(target, recap.durationSeconds, recap.stops, openRef.current)
    audio.currentTime = at
    setTime(at)
  }

  const togglePlay = () => {
    if (playing) audioRef.current?.pause()
    else play()
  }

  const answer = (optionId: string) => {
    if (open === null) return
    const question = questions[open] as RecallQuestion
    props.onAnswer(question.id, optionId)
    openRef.current = openStop(questions, { ...answers, [question.id]: optionId }, recap.stops)
    setPhase('play')
    play()
  }

  const finish = async () => {
    setPhase('sending')
    try {
      const result = await props.finish(answers)
      setOutcome(result)
      setPhase('results')
      props.onFinished(result)
    } catch (err) {
      if (err instanceof RecallNotDueError) setPhase('done-elsewhere')
      else {
        console.error('Could not check the recap answers', err)
        setPhase('send-error')
      }
    }
  }

  const onEnded = () => {
    setPlaying(false)
    setTime(recap.durationSeconds)
    if (openRef.current === null && phase === 'play') void finish()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const el = e.target as HTMLElement
    if (!ready || typing(el) || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key.toLowerCase() === 'c') {
      setCaptionsOn((on) => !on)
      return
    }
    if (phase !== 'play') return
    if (e.key === ' ' && !el.closest('button')) {
      e.preventDefault()
      togglePlay()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      seekTo(time + (e.key === 'ArrowLeft' ? -SEEK_STEP : SEEK_STEP))
    }
  }

  const caption = media.status === 'ready' && captionsOn && phase !== 'results' ? captionAt(media.captions, time)?.text ?? null : null
  const allRight = outcome ? outcomeMarks(outcome).every((m) => m.correct) : false
  const scenePhase = phase === 'stop' ? 'stop' : phase === 'results' ? 'results' : 'play'
  const question = phase === 'stop' && open !== null ? questions[open] : undefined
  const transcriptId = `${id}-transcript`

  return (
    <section ref={rootRef} className="recap card" aria-labelledby={`${id}-title`} tabIndex={-1} onKeyDown={onKeyDown}>
      <header className="recap__head">
        <h3 id={`${id}-title`} className="recap__title">
          {t('recap.title', { title: lessonTitle })}
        </h3>
        <Pill tone="violet" kind="label">
          {t('recap.aiVoice')}
        </Pill>
        <button type="button" className="btn btn--tool recap__close" onClick={props.onClose} aria-label={t('recap.close')}>
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <RecapScene pose={figureState(poseAt(recap.cues, time), scenePhase, allRight)} caption={caption} dimmed={!!question}>
        {media.status === 'loading' && (
          <p className="recap__state" role="status">
            {t('recap.loading')}
          </p>
        )}
        {failed && (
          <div className="recap__state" role="alert">
            <p>{t('recap.mediaError')}</p>
            <Button variant="pop" onClick={props.onTextInstead}>
              {t('recap.asText')}
            </Button>
          </div>
        )}
        {question && (
          <RecapQuestionCard
            question={question}
            number={(open ?? 0) + 1}
            total={questions.length}
            initial={answers[question.id] ?? null}
            onContinue={answer}
          />
        )}
      </RecapScene>

      {media.status === 'ready' && (
        <audio
          ref={audioRef}
          src={media.audioSrc}
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={onEnded}
          onError={() => setAudioFailed(true)}
        />
      )}

      {phase !== 'results' && !failed && (
        <>
          <RecapControls
            time={time}
            duration={recap.durationSeconds}
            stops={recap.stops}
            answered={open ?? recap.stops.length}
            playing={playing}
            disabled={!ready || phase !== 'play'}
            captions={captionsOn}
            transcript={transcriptOn}
            transcriptId={transcriptId}
            onPlayPause={togglePlay}
            onSeek={seekTo}
            onCaptions={() => setCaptionsOn((on) => !on)}
            onTranscript={() => setTranscriptOn((on) => !on)}
          />
          <p className="recap__keys">{t('recap.keys')}</p>
        </>
      )}

      {phase === 'sending' && (
        <p className="recap__status" role="status">
          {t('recap.sending')}
        </p>
      )}
      {phase === 'done-elsewhere' && (
        <Callout tone="plain" title={t('recap.alreadyDone')}>
          <Button variant="ghost" onClick={props.onClose}>
            {t('recap.close')}
          </Button>
        </Callout>
      )}
      {phase === 'send-error' && (
        <div className="recap__status" role="alert">
          <p>{t('recap.sendError')}</p>
          <Button variant="pop" onClick={() => void finish()}>
            {t('recap.retry')}
          </Button>
        </div>
      )}
      {phase === 'results' && outcome && <RecapResults questions={questions} outcome={outcome} />}

      {transcriptOn && (
        <div id={transcriptId} className="recap__transcript">
          <h4 className="recap__transcript-title">{t('recap.transcript')}</h4>
          <p>{recap.transcript}</p>
        </div>
      )}
    </section>
  )
}
