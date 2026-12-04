import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  fetchAiSession,
  postAiPrediction,
  restartAiLesson,
  saveAiState,
  sendAiTick,
} from '../../api/aiBasics'
import { SignInRequiredError } from '../../api/practice'
import {
  type AiPredictionResult,
  type AiProgress,
  type AiSession,
  type AiState,
  type AiWhatIfView,
  type StarResult,
} from '../../api/types'
import { onBeforeSignOut } from '../../auth/beforeSignOut'
import { useAuth } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { GuessCard } from '../lab/learning/GuessCard'
import { FeedbackBox, type FeedbackView } from '../simulation/FeedbackBox'
import { RestartScreen } from '../simulation/RestartScreen'
import { formatDuration } from '../simulation/activeTimer'
import { useActiveTimer } from '../simulation/useActiveTimer'
import { isKeyMoment } from './aiBoard'
import { aiFeedback } from './aiFeedback'
import { initialState, isDone, progressOf } from './aiRules'
import { AiSync, type AiSyncHandlers } from './aiSync'
import { AiCompletionDialog } from './AiCompletionDialog'
import { AiBoard } from './boards/AiBoard'

type Phase = 'intro' | 'restart' | 'guess' | 'playing' | 'explain' | 'done'

const NO_HANDLERS: AiSyncHandlers = {
  save: () => Promise.reject(new Error('AiSync is not ready')),
  getState: () => ({ mode: 'sort', placed: [] }),
  onSaved: () => {},
  onConflict: () => {},
  onFailed: () => {},
}

const RETRY_MS = 5000

type AiPlayProps = {
  session: AiSession
  again: boolean
  onAgainHandled: () => void
  /** From the completion dialog: watch a What if. */
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** An AI lesson's activity (docs/specs/ai-basics.md, 4): intro, the work area, the guess, then the done dialog. */
export function AiPlay({ session, again, onAgainHandled, onWhatIf }: AiPlayProps) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const { slug } = session.lesson
  const { activity } = session

  const initial = session.progress
  const [progress, setProgress] = useState<AiProgress>(initial)
  const [stars, setStars] = useState<StarResult | null>(null)
  const [state, setStateValue] = useState<AiState>(() => initial.state ?? initialState(activity))
  const stateRef = useRef(state)
  const setState = useCallback((next: AiState) => {
    stateRef.current = next
    setStateValue(next)
  }, [])
  const [phase, setPhase] = useState<Phase>(() =>
    again
      ? 'restart'
      : initial.attemptFinishedAt
        ? 'done'
        : initial.state === null && initial.activeSeconds === 0
          ? 'intro'
          : 'playing',
  )
  const [restartFrom, setRestartFrom] = useState<Phase | null>(null)
  const [restartPending, setRestartPending] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackView>(null)
  const [offline, setOffline] = useState(false)
  const [toast, setToast] = useState<string | null>(() =>
    !again && !initial.attemptFinishedAt && (initial.state !== null || initial.activeSeconds > 0) ? t('ai.play.welcomeBack') : null,
  )

  // The guess before the key moment, asked once per attempt on this page (docs/specs/ai-basics.md, 4).
  const prediction = session.learning.prediction
  const [guess, setGuess] = useState<{ optionId: string; result: AiPredictionResult } | null>(null)
  const [guessBusy, setGuessBusy] = useState(false)
  const pending = useRef<AiState | null>(null)

  const [sync] = useState(() => new AiSync(NO_HANDLERS, initial.stateVersion))

  const onSignInLost = useCallback(() => {
    void refresh()
  }, [refresh])

  // --- Time and saves (as the lab) ---

  const reloadRef = useRef<() => void>(() => {})
  const sendTime = useCallback(
    async (seconds: number) => {
      try {
        const result = await sendAiTick(slug, seconds)
        setOffline(false)
        if (sync.isBehind(result.stateVersion)) reloadRef.current()
      } catch (err) {
        if (err instanceof SignInRequiredError) onSignInLost()
        else setOffline(true)
        throw err
      }
    },
    [slug, sync, onSignInLost],
  )
  const { timer, seconds, refresh: refreshTime } = useActiveTimer(phase === 'playing', sendTime)

  const openedWith = initial.activeSeconds
  useLayoutEffect(() => {
    timer.reset(openedWith)
    refreshTime()
  }, [timer, openedWith, refreshTime])

  const applyServer = useCallback(
    (p: AiProgress) => {
      setState(p.state ?? initialState(activity))
      sync.reset(p.stateVersion)
      setProgress(p)
      timer.reset(p.activeSeconds)
      refreshTime()
      setPhase(p.attemptFinishedAt ? 'done' : 'playing')
    },
    [activity, setState, sync, timer, refreshTime],
  )

  useEffect(() => {
    reloadRef.current = () => {
      fetchAiSession(slug, lang)
        .then((s) => {
          if (s.progress.stateVersion === sync.version) return
          applyServer(s.progress)
          setToast(t('ai.play.reloaded'))
        })
        .catch((err: unknown) => {
          if (err instanceof SignInRequiredError) onSignInLost()
        })
    }
  }, [slug, lang, sync, applyServer, t, onSignInLost])

  useLayoutEffect(() => {
    sync.setHandlers({
      save: (body) => saveAiState(slug, body, lang),
      getState: () => stateRef.current,
      onSaved: (result) => {
        setProgress(result.progress)
        timer.sync(result.progress.activeSeconds)
        refreshTime()
        setOffline(false)
        if (result.stars) setStars(result.stars)
      },
      onConflict: (fresh) => {
        applyServer(fresh)
        setToast(t('ai.play.reloaded'))
      },
      onFailed: (err) => {
        if (err instanceof SignInRequiredError) onSignInLost()
        else setOffline(true)
      },
    })
  }, [sync, slug, lang, timer, refreshTime, applyServer, t, onSignInLost])

  useEffect(() => {
    if (!offline) return
    const retry = () => {
      if (sync.dirty) void sync.save()
    }
    const every = window.setInterval(retry, RETRY_MS)
    window.addEventListener('online', retry)
    return () => {
      window.clearInterval(every)
      window.removeEventListener('online', retry)
    }
  }, [offline, sync])

  useEffect(
    () =>
      onBeforeSignOut(async () => {
        await timer.flush()
        await sync.save()
      }),
    [timer, sync],
  )

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), RETRY_MS)
    return () => window.clearTimeout(id)
  }, [toast])

  // --- Moves ---

  const apply = useCallback(
    (next: AiState, guessed: boolean) => {
      const before = stateRef.current
      setState(next)
      const line = aiFeedback(before, next, activity)
      setFeedback(line ? { tone: line.tone, text: t(line.key, line.values) } : null)
      sync.record(timer.take())
      void sync.save()
      if (isDone(next, activity)) setPhase(guessed ? 'explain' : 'done')
    },
    [activity, setState, sync, timer, t],
  )

  const change = useCallback(
    (next: AiState) => {
      if (phase !== 'playing') return
      if (prediction && !guess && isKeyMoment(stateRef.current, next, activity)) {
        pending.current = next
        setPhase('guess')
        return
      }
      apply(next, guess !== null)
    },
    [phase, prediction, guess, activity, apply],
  )

  const lockGuess = async (optionId: string) => {
    setGuessBusy(true)
    try {
      const result = await postAiPrediction(slug, optionId, lang)
      setGuess({ optionId, result })
      setPhase('playing')
      const next = pending.current
      pending.current = null
      if (next) apply(next, true)
    } catch (err) {
      if (err instanceof SignInRequiredError) onSignInLost()
      else setToast(t('learn.saveError'))
    } finally {
      setGuessBusy(false)
    }
  }

  // --- Start again ---

  const openRestart = () => {
    setRestartFrom(phase)
    setPhase('restart')
  }

  const restart = async () => {
    setRestartPending(true)
    try {
      await timer.flush()
      await sync.save()
      const { progress: fresh } = await restartAiLesson(slug)
      applyServer(fresh)
      setStars(null)
      setGuess(null)
      setFeedback(null)
      setRestartFrom(null)
      setPhase('intro')
      onAgainHandled()
    } catch (err) {
      if (err instanceof SignInRequiredError) onSignInLost()
      else setToast(t('ai.play.restartError'))
    } finally {
      setRestartPending(false)
    }
  }

  const cancelRestart = () => {
    if (restartFrom === null) {
      onAgainHandled()
      void navigate('/practice')
      return
    }
    setPhase(restartFrom)
    setRestartFrom(null)
  }

  const step = progressOf(state, activity)
  const progressText = t('ai.play.progress', { n: step.done, total: step.total })
  const guessOption = guess ? prediction?.options.find((o) => o.id === guess.optionId) : undefined

  return (
    <div className="mission ai-play">
      <div className="mission-bar ai-bar">
        <Link to="/practice" className="mission-bar__exit" aria-label={t('sim.exitShort')}>
          <span className="mission-bar__long">{t('sim.exit')}</span>
          <span className="mission-bar__short" aria-hidden="true">←</span>
        </Link>
        <h1 className="mission-bar__name">{session.lesson.title}</h1>
        <div className="mission-bar__progress">
          <span className="mission-bar__long">{progressText}</span>
          <span className="mission-bar__short" aria-hidden="true">
            {step.done}/{step.total}
          </span>
          <div
            className="mission-bar__meter"
            role="progressbar"
            aria-label={t('ai.play.progressLabel')}
            aria-valuemin={0}
            aria-valuemax={step.total}
            aria-valuenow={step.done}
            aria-valuetext={progressText}
          >
            <span style={{ width: `${step.total ? (step.done / step.total) * 100 : 0}%` }} />
          </div>
        </div>
        <p className="mission-bar__timer">
          <span aria-hidden="true">⏱ </span>
          <time role="timer" aria-label={t('ai.play.timerLabel')} dateTime={`PT${seconds}S`}>
            {formatDuration(seconds)}
          </time>
          <span className="mission-bar__estimate mission-bar__long"> / {t('sim.estimate', { n: session.lesson.minutes })}</span>
        </p>
        {phase === 'playing' && (
          <button type="button" className="btn btn--ghost ai-bar__reset" onClick={openRestart}>
            <span aria-hidden="true">↺</span> <span className="mission-bar__long">{t('ai.play.reset')}</span>
            <span className="visually-hidden mission-bar__short-label">{t('ai.play.reset')}</span>
          </button>
        )}
      </div>

      <div className="ai-play__body">
        {toast && (
          <p className="ai-play__toast" role="status">
            {toast}
          </p>
        )}
        {offline && (
          <p className="ai-play__offline" role="alert">
            {t('ai.play.offline')}
          </p>
        )}
        <div className="ai-play__work" inert={phase !== 'playing' ? true : undefined}>
          <AiBoard activity={activity} state={state} onChange={change} readOnly={phase !== 'playing'} />
        </div>
        <FeedbackBox feedback={feedback} hint={t(`ai.hint.${activity.mode}`)} />
      </div>

      {phase === 'intro' && (
        <div className="sim-cover">
          <section className="card sim-cover__card ai-intro" aria-labelledby="ai-intro-title">
            <p className="eyebrow">{t('ai.play.introEyebrow', { n: session.lesson.number })}</p>
            <h2 id="ai-intro-title" className="title">
              {session.lesson.title}
            </h2>
            <p className="sim-cover__mission">{session.lesson.hook}</p>
            <p>{t(`ai.intro.${activity.mode}`)}</p>
            <IntroGo onGo={() => setPhase('playing')} label={t('ai.play.go')} />
          </section>
        </div>
      )}

      {phase === 'restart' && (
        <RestartScreen
          pending={restartPending}
          onRestart={() => void restart()}
          onCancel={cancelRestart}
          body={
            progress.bestSeconds !== null
              ? t('ai.play.restartBest', { time: formatDuration(progress.bestSeconds) })
              : t('ai.play.restartBody')
          }
        />
      )}

      {phase === 'guess' && prediction && <GuessCard prediction={prediction} busy={guessBusy} onGuess={(id) => void lockGuess(id)} />}

      {phase === 'explain' && guess && (
        <div className="sim-cover">
          <WhatHappened
            guessText={guessOption?.text ?? ''}
            rightText={prediction?.options.find((o) => o.id === guess.result.correctOptionId)?.text ?? ''}
            correct={guess.result.myGuess.correct}
            why={guess.result.why}
            onNext={() => setPhase('done')}
          />
        </div>
      )}

      {phase === 'done' && (
        <AiCompletionDialog
          session={session}
          seconds={progress.activeSeconds}
          mistakes={progress.mistakes}
          bestSeconds={progress.bestSeconds}
          attempt={progress.attempt}
          stars={stars}
          onAgain={openRestart}
          onWhatIf={onWhatIf}
        />
      )}
    </div>
  )
}

function IntroGo({ onGo, label }: { onGo: () => void; label: string }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <button ref={button} type="button" className="btn btn--pop" onClick={onGo}>
      {label}
    </button>
  )
}

type WhatHappenedProps = { guessText: string; rightText: string; correct: boolean; why: string; onNext: () => void }

/** After the key moment: the student's guess against what happened, and why (docs/specs/ai-basics.md, Flow A, 6). */
function WhatHappened({ guessText, rightText, correct, why, onNext }: WhatHappenedProps) {
  const { t } = useI18n()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus(), [])
  return (
    <section className="card sim-cover__card what-happened" role="dialog" aria-modal="true" aria-labelledby="ai-what-title">
      <h2 id="ai-what-title" className="title">
        {t('labWhat.title')}
      </h2>
      <p className={`what-happened__guess ${correct ? 'is-right' : ''}`.trim()}>
        {t(correct ? 'learn.whatGuessedRight' : 'learn.whatGuessedWrong', { option: guessText })}
      </p>
      {!correct && <p className="what-happened__right">{t('learn.happened', { option: rightText })}</p>}
      <p>{why}</p>
      <button ref={button} type="button" className="btn btn--pop" onClick={onNext}>
        {t('labWhat.next')}
      </button>
    </section>
  )
}
