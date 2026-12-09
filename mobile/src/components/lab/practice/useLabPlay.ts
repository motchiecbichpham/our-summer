// The lab bench's state and moves, as the web's LabPractice (docs/specs/experiment-practice.md): every move goes
// through the shared `apply`, warnings flash in the scene, reactions play there, and each applied move is saved. The
// guess comes before the last step (docs/specs/lab-learning-loop.md, 4.2); a What if is a sandbox (4.3).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { postWhatIf } from '../../../api/learning'
import { useI18n } from '../../../i18n/useI18n'
import {
  firstPhase,
  guessComesFirst,
  isWelcomeBack,
  labModelOf,
  labRules,
  labText,
  lastGoalStep,
  reactionToPlay,
  touchedItem,
  type BenchSaveResult,
  type LabFact,
  type LabLearning,
  type LabPhase,
  type LabProgress,
  type LabRef,
  type LabSession,
  type WhatIfResult,
  type WhatIfView,
} from '../../../shared'
import { useLabCoach, type CoachNotice } from '../../coach/useLabCoach'
import { readReducedMotion } from './sceneSetup'
import { RETRY_MS, useBenchSaves } from './useBenchSaves'
import { type SceneCommand } from './useScene'

/** The reaction plays fully before "What happened?". */
const FINISH_MS = 2600
const TOAST_MS = RETRY_MS

export type MoveResult = 'applied' | 'warning' | 'ignored'

/** A What if run (docs/specs/lab-learning-loop.md, 4.3): the session already holds the changed rules. */
export type WhatIfRun = { view: WhatIfView; guess: string; removed: string[]; onExit: () => void }

type PlayOptions = { session: LabSession; again: boolean; whatIf: WhatIfRun | null; send: (message: SceneCommand) => void }

export function useLabPlay({ session, again, whatIf, send }: PlayOptions) {
  const { t, lang } = useI18n()
  const { slug } = session.experiment
  const model = useMemo(() => labModelOf(session), [session])
  const tx = useMemo(() => labText(t, lang, model), [t, lang, model])
  const initial = session.progress

  const [bench, setBenchState] = useState<LabFact[]>(() => labRules.initialBench(model, initial.bench))
  const benchRef = useRef(bench)
  const setBench = useCallback((next: LabFact[]) => {
    benchRef.current = next
    setBenchState(next)
  }, [])
  const [phase, setPhaseState] = useState<LabPhase>(() => firstPhase(initial, again, !!whatIf))
  const phaseRef = useRef(phase)
  const setPhase = useCallback((next: LabPhase | ((p: LabPhase) => LabPhase)) => {
    const value = typeof next === 'function' ? next(phaseRef.current) : next
    phaseRef.current = value
    setPhaseState(value)
  }, [])
  const [feedback, setFeedback] = useState<CoachNotice | null>(null)
  const [toast, setToast] = useState<string | null>(() => (!whatIf && isWelcomeBack(initial, again) ? t('labPractice.welcomeBack') : null))
  const [mistakes, setMistakes] = useState(initial.mistakes)
  const [reactionText, setReactionText] = useState<string | null>(null)
  const [prediction, setPrediction] = useState<LabLearning['prediction']>(session.learning.prediction)
  const guessedAttempt = useRef<number | null>(session.learning.prediction?.guessedInAttempt ?? null)
  const pendingAdd = useRef<labRules.LabIntent | null>(null)
  const lastStep = useMemo(() => lastGoalStep(model.goal), [model])
  const [whatIfResult, setWhatIfResult] = useState<{ result: WhatIfResult | null; failed: boolean }>({ result: null, failed: false })
  const finishShown = useRef(false)
  const lastItem = useRef<string | null>(null)
  const reduced = useRef(false)

  useEffect(() => {
    void readReducedMotion().then((value) => {
      reduced.current = value
    })
  }, [])

  const onServer = useCallback(
    (p: LabProgress) => {
      setBench(labRules.initialBench(model, p.bench))
      setMistakes(p.mistakes)
      setPhase((cur) => (p.attemptFinishedAt ? 'done' : cur === 'finishing' ? 'playing' : cur))
    },
    [model, setBench, setPhase],
  )
  const onSaved = useCallback(
    (result: BenchSaveResult) => {
      setMistakes(result.progress.mistakes)
      if (result.done && !finishShown.current) {
        finishShown.current = true
        setPhase((p) => (p === 'playing' ? 'finishing' : p))
      } else if (!result.done) setPhase((p) => (p === 'finishing' ? 'playing' : p))
    },
    [setPhase],
  )
  const running = phase === 'playing' && !whatIf
  const saves = useBenchSaves({ slug, initial, running, benchRef, onServer, onSaved, setToast })
  const getBench = useCallback(() => benchRef.current, [])
  const coach = useLabCoach({
    attempt: saves.progress.attempt,
    model,
    tx,
    stepCount: session.steps.length,
    initialEnabled: session.coachEnabled && !whatIf,
    playing: running,
    getBench,
  })

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => {
    if (phase !== 'finishing') return
    const id = setTimeout(() => setPhase('explain'), reduced.current ? 0 : FINISH_MS)
    return () => clearTimeout(id)
  }, [phase, setPhase])

  const playReaction = useCallback(
    (container: LabRef, before: labRules.ReactionState | null, next: LabFact[]) => {
      const play = reactionToPlay(model, before, next, container)
      if (!play) return
      send({ type: 'effect', key: labRules.refKey(container), effect: play.reaction.effect, strength: play.strength, tint: play.tint, instant: false })
      setReactionText(tx.effect(play))
    },
    [model, tx, send],
  )

  /** The reactions already in the containers, to draw again at their end state (a reload, a remount). */
  const replay = useCallback((): SceneCommand[] => {
    const now = benchRef.current
    return labRules.placedWith(model, now, 'container').flatMap((c) => {
      const play = reactionToPlay(model, null, now, c)
      return play ? [{ type: 'effect' as const, key: labRules.refKey(c), effect: play.reaction.effect, strength: play.strength, tint: play.tint, instant: true }] : []
    })
  }, [model])

  const finishWhatIf = useCallback(
    (run: WhatIfRun, next: LabFact[]) => {
      setPhase('finishing')
      postWhatIf(slug, run.view.id, run.guess, next, lang)
        .then((result) => setWhatIfResult({ result, failed: false }))
        .catch(() => setWhatIfResult({ result: null, failed: true }))
    },
    [slug, lang, setPhase],
  )

  const perform = useCallback(
    (intent: labRules.LabIntent): MoveResult => {
      if (phaseRef.current !== 'playing') return 'ignored'
      const guessState = { prediction, guessedAttempt: guessedAttempt.current, attempt: saves.progress.attempt, lastStep }
      if (!whatIf && guessComesFirst(model, intent, guessState)) {
        // The first add of the last step: ask for the guess first, then do the add.
        pendingAdd.current = intent
        setPhase('guess')
        return 'ignored'
      }
      const before = benchRef.current
      const outcome = labRules.apply(model, before, intent)
      if (outcome.kind === 'ignored') return 'ignored'
      lastItem.current = touchedItem(intent)
      if (outcome.kind === 'warning') {
        const notice: CoachNotice = { tone: 'warn', text: tx.warning(outcome.warning) }
        setFeedback(notice)
        send({ type: 'flash', keys: outcome.flash })
        coach.outcome(before, outcome, notice)
        return 'warning'
      }
      const container = intent.kind === 'add' || intent.kind === 'stir' || intent.kind === 'empty' ? intent.container : null
      const reactionBefore = container && intent.kind !== 'empty' ? labRules.leadReaction(model, before, container) : null
      setBench(outcome.bench)
      const notice: CoachNotice | null = outcome.error
        ? { tone: 'error', text: tx.error(outcome.error) }
        : outcome.fixed
          ? { tone: 'ok', text: t('labPractice.fixed') }
          : null
      setFeedback(notice)
      if (outcome.error && !whatIf) setMistakes((m) => m + 1)
      coach.outcome(outcome.bench, outcome, notice)
      if (intent.kind === 'empty') setReactionText(null)
      if (intent.kind === 'stir') send({ type: 'stir', key: labRules.refKey(intent.container) })
      if (container && intent.kind !== 'empty') playReaction(container, reactionBefore, outcome.bench)
      if (whatIf) {
        // A sandbox: nothing is saved until its changed steps are done.
        if (labRules.whatIfOutcome(outcome.bench, model, whatIf.view.watch)) finishWhatIf(whatIf, outcome.bench)
        return 'applied'
      }
      saves.save()
      if (labRules.isDone(outcome.bench, model)) {
        finishShown.current = true
        setPhase('finishing')
      }
      return 'applied'
    },
    [model, tx, t, prediction, saves, lastStep, whatIf, setPhase, setBench, send, coach, playReaction, finishWhatIf],
  )

  return {
    model,
    tx,
    slug,
    bench,
    benchRef,
    setBench,
    phase,
    phaseRef,
    setPhase,
    feedback,
    setFeedback,
    toast,
    setToast,
    mistakes,
    reactionText,
    setReactionText,
    prediction,
    setPrediction,
    guessedAttempt,
    pendingAdd,
    whatIfResult,
    finishShown,
    lastItem,
    saves,
    coach,
    perform,
    replay,
  }
}

export type LabPlay = ReturnType<typeof useLabPlay>
