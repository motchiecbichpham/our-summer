import { useCallback, useEffect, useMemo, useRef } from 'react'
import { type LabFact } from '../../api/types'
import { useI18n } from '../../i18n'
import { type LabModel, type Outcome } from '../lab/practice/labBench'
import { type LabText } from '../lab/practice/labText'
import { templatePose } from './coachText'
import { LabCoachBrain, type LabDecision } from './labCoach'
import { labCoachKey, labCoachParams } from './labCoachText'
import { useCoachCore, type CoachNotice, type Spoken } from './useCoach'

type Options = {
  slug: string
  attempt: number
  model: LabModel
  tx: LabText
  stepCount: number
  initialEnabled: boolean
  playing: boolean
  getBench: () => LabFact[]
}

/** Pin on the lab bench: the case coach's voice and corner (`useCoachCore`), with the lab's brain and words. */
export function useLabCoach({ slug, attempt, model, tx, stepCount, initialEnabled, playing, getBench }: Options) {
  const { t } = useI18n()

  const brainRef = useRef<LabCoachBrain | null>(null)
  const brainFor = useRef<{ model: LabModel; attempt: number } | null>(null)
  const brain = useCallback(() => {
    if (!brainRef.current || brainFor.current?.model !== model || brainFor.current.attempt !== attempt) {
      brainRef.current = new LabCoachBrain(model, stepCount, performance.now())
      brainFor.current = { model, attempt }
    }
    return brainRef.current
  }, [model, stepCount, attempt])

  const speak = useCallback(
    (decision: LabDecision | null): Spoken | null => {
      if (!decision) return null
      const params = labCoachParams(model, tx, decision)
      return {
        text: t(labCoachKey(model, decision), params),
        params,
        tone: decision.kind,
        pose: templatePose(decision),
        focusKey: decision.focusKey,
        ask: null,
      }
    },
    [model, tx, t],
  )

  const core = useCoachCore({
    slug,
    attempt,
    initialEnabled,
    playing,
    tick: () => speak(brain().tick(getBench(), performance.now())),
  })
  const { mode, deliver, notify, settle, setGestureLook } = core

  useEffect(() => {
    brain().mode = mode
  }, [brain, mode])

  /** After every move: Pin may speak, and the move's warning, error or "Fixed!" shows in its bubble. */
  const outcome = useCallback(
    (bench: LabFact[], result: Outcome, notice: CoachNotice | null) => {
      const decision = brain().outcome(bench, result, performance.now())
      if (mode === 'off') return
      if (decision) deliver(speak(decision), false, notice)
      else if (notice) notify(notice)
      else if (result.kind === 'applied') settle()
    },
    [brain, deliver, speak, notify, settle, mode],
  )

  /** A notice from the page that isn't a bench move (a substance dropped next to a container). */
  const say = useCallback(
    (notice: CoachNotice) => {
      if (mode !== 'off') notify(notice)
    },
    [mode, notify],
  )

  const setGesture = useCallback(
    (on: boolean) => {
      brain().setGesture(on)
      setGestureLook(on)
    },
    [brain, setGestureLook],
  )

  const activity = useCallback(() => brain().activity(performance.now()), [brain])

  const ask = useCallback(
    (focusItem: string | null) => {
      if (mode === 'off') return
      deliver(speak(brain().ask(getBench(), focusItem, performance.now())), true)
    },
    [mode, brain, deliver, speak, getBench],
  )

  return useMemo(
    () => ({ ...core, outcome, say, setGesture, activity, ask }),
    [core, outcome, say, setGesture, activity, ask],
  )
}

export type LabCoach = ReturnType<typeof useLabCoach>
