// An AI lesson's activity, as the web's AiPlay (docs/specs/ai-basics.md, 4): intro, the work area, the guess before
// the key moment, "What happened?", restart and done. The rules, moves and feedback are the shared ones.
import { useCallback, useEffect, useRef, useState } from 'react'

import { postAiPrediction, restartAiLesson } from '../../../api/aiBasics'
import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiFeedback, aiRules, type AiPredictionResult, type AiProgress, type AiSession, type AiState } from '../../../shared'
import { feedbackIcons } from '../aiDisplay'
import { RETRY_MS, useAiSaves } from './useAiSaves'

export type Phase = 'intro' | 'restart' | 'guess' | 'playing' | 'explain' | 'done'
export type FeedbackView = { tone: keyof typeof feedbackIcons; text: string } | null

const firstPhase = (again: boolean, p: AiProgress): Phase => {
  if (again) return 'restart'
  if (p.attemptFinishedAt) return 'done'
  return p.state === null && p.activeSeconds === 0 ? 'intro' : 'playing'
}

type PlayOptions = { session: AiSession; again: boolean; onAgainHandled: () => void; onLeave: () => void }

export function useAiPlay({ session, again, onAgainHandled, onLeave }: PlayOptions) {
  const { t, lang } = useI18n()
  const { slug } = session.lesson
  const { activity } = session
  const initial = session.progress
  const prediction = session.learning.prediction

  const [state, setStateValue] = useState<AiState>(() => initial.state ?? aiRules.initialState(activity))
  const stateRef = useRef(state)
  const setState = useCallback((next: AiState) => {
    stateRef.current = next
    setStateValue(next)
  }, [])
  const [phase, setPhase] = useState<Phase>(() => firstPhase(again, initial))
  const [restartFrom, setRestartFrom] = useState<Phase | null>(null)
  const [restartPending, setRestartPending] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackView>(null)
  const [toast, setToast] = useState<string | null>(() => (firstPhase(again, initial) === 'playing' ? t('ai.play.welcomeBack') : null))
  const [guess, setGuess] = useState<{ optionId: string; result: AiPredictionResult } | null>(null)
  const [guessBusy, setGuessBusy] = useState(false)
  const pending = useRef<AiState | null>(null)

  const onServer = useCallback(
    (p: AiProgress) => {
      setState(p.state ?? aiRules.initialState(activity))
      setPhase(p.attemptFinishedAt ? 'done' : 'playing')
    },
    [activity, setState],
  )
  const saves = useAiSaves({ slug, initial, running: phase === 'playing', stateRef, onServer, setToast })

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), RETRY_MS)
    return () => clearTimeout(id)
  }, [toast])

  const apply = (next: AiState, guessed: boolean) => {
    const line = aiFeedback(stateRef.current, next, activity)
    setState(next)
    setFeedback(line ? { tone: line.tone, text: t(line.key, line.values) } : null)
    saves.save()
    if (aiRules.isDone(next, activity)) setPhase(guessed ? 'explain' : 'done')
  }

  /** A move on the board; the guess comes first at the key moment (once per attempt). */
  const change = (next: AiState) => {
    if (phase !== 'playing') return
    if (prediction && !guess && aiBoard.isKeyMoment(stateRef.current, next, activity)) {
      pending.current = next
      setPhase('guess')
      return
    }
    apply(next, guess !== null)
  }

  const lockGuess = async (optionId: string) => {
    setGuessBusy(true)
    try {
      const result = await postAiPrediction(slug, optionId, lang)
      setGuess({ optionId, result })
      setPhase('playing')
      const next = pending.current
      pending.current = null
      if (next) apply(next, true)
    } catch {
      setToast(t('learn.saveError'))
    } finally {
      setGuessBusy(false)
    }
  }

  const openRestart = () => {
    setRestartFrom(phase)
    setPhase('restart')
  }

  const restart = async () => {
    setRestartPending(true)
    try {
      await saves.flush()
      const { progress: fresh } = await restartAiLesson(slug)
      saves.applyServer(fresh)
      saves.setStars(null)
      setGuess(null)
      setFeedback(null)
      setRestartFrom(null)
      setPhase('intro')
      onAgainHandled()
    } catch {
      setToast(t('ai.play.restartError'))
    } finally {
      setRestartPending(false)
    }
  }

  const cancelRestart = () => {
    if (restartFrom === null) {
      onAgainHandled()
      onLeave()
      return
    }
    setPhase(restartFrom)
    setRestartFrom(null)
  }

  return {
    ...saves,
    state,
    phase,
    feedback,
    toast,
    guess,
    guessBusy,
    restartPending,
    step: aiRules.progressOf(state, activity),
    go: () => setPhase('playing'),
    finishExplain: () => setPhase('done'),
    change,
    lockGuess,
    openRestart,
    restart,
    cancelRestart,
  }
}

export type AiPlayApi = ReturnType<typeof useAiPlay>
