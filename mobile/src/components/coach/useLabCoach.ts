// Pin on the mobile lab bench (docs/specs/practice-coach.md): the shared LabCoachBrain decides when to speak and
// about what, the shared templates say it, and the setting saves through /api/practice/settings, as on the web. On a
// phone Pin is a 2D chat: what Pin says stays in a short list instead of a bubble beside a 3D figure.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { saveCoachSetting } from '../../api/coach'
import { useI18n } from '../../i18n/useI18n'
import { LabCoachBrain, labCoachKey, labCoachParams, type CoachKind, type LabDecision, type LabFact, type LabText, type labRules } from '../../shared'

type LabModel = labRules.LabModel

const TICK_MS = 1000
/** The chat keeps Pin's last few lines. */
export const CHAT_LINES = 4

export type CoachNotice = { tone: 'error' | 'warn' | 'ok'; text: string }

export type ChatLine = { id: number; notice: CoachNotice | null; text: string | null; tone: CoachKind; asked: boolean; focusKey: string | null }

type Options = {
  attempt: number
  model: LabModel
  tx: LabText
  stepCount: number
  initialEnabled: boolean
  playing: boolean
  getBench: () => LabFact[]
}

export function useLabCoach({ attempt, model, tx, stepCount, initialEnabled, playing, getBench }: Options) {
  const { t } = useI18n()
  const [enabled, setEnabledState] = useState(initialEnabled)
  const [chat, setChat] = useState<{ attempt: number; lines: ChatLine[] }>({ attempt, lines: [] })
  const lines = chat.attempt === attempt ? chat.lines : []
  const nextId = useRef(1)
  const mode = enabled ? 'on' : 'off'

  const brainRef = useRef<{ brain: LabCoachBrain; model: LabModel; attempt: number } | null>(null)
  const brain = useCallback(() => {
    const held = brainRef.current
    if (held && held.model === model && held.attempt === attempt) return held.brain
    const made = new LabCoachBrain(model, stepCount, Date.now())
    brainRef.current = { brain: made, model, attempt }
    return made
  }, [model, stepCount, attempt])

  useEffect(() => {
    brain().mode = mode
  }, [brain, mode])

  const append = useCallback(
    (line: Omit<ChatLine, 'id'>) => {
      const id = nextId.current++
      setChat((prev) => ({ attempt, lines: [...(prev.attempt === attempt ? prev.lines : []), { ...line, id }].slice(-CHAT_LINES) }))
    },
    [attempt],
  )

  const speak = useCallback(
    (decision: LabDecision | null, asked: boolean, notice: CoachNotice | null = null) => {
      if (!decision) return
      const text = t(labCoachKey(model, decision), labCoachParams(model, tx, decision))
      append({ notice, text, tone: decision.kind, asked, focusKey: decision.focusKey })
    },
    [t, model, tx, append],
  )

  const notify = useCallback(
    (notice: CoachNotice) => append({ notice, text: null, tone: notice.tone === 'ok' ? 'cheer' : 'warn', asked: false, focusKey: null }),
    [append],
  )

  useEffect(() => {
    if (!playing || mode === 'off') return
    const id = setInterval(() => speak(brain().tick(getBench(), Date.now()), false), TICK_MS)
    return () => clearInterval(id)
  }, [playing, mode, brain, speak, getBench])

  /** After every move: Pin may speak, and the move's warning, error or "Fixed!" shows in the chat. */
  const outcome = useCallback(
    (bench: LabFact[], result: labRules.Outcome, notice: CoachNotice | null) => {
      const decision = brain().outcome(bench, result, Date.now())
      if (mode === 'off') return
      if (decision) speak(decision, false, notice)
      else if (notice) notify(notice)
    },
    [brain, mode, speak, notify],
  )

  const activity = useCallback(() => brain().activity(Date.now()), [brain])

  /** A notice that isn't a bench move (a substance dropped next to a container), as on the web. */
  const say = useCallback(
    (notice: CoachNotice) => {
      if (mode !== 'off') notify(notice)
    },
    [mode, notify],
  )

  /** Pin keeps quiet about idling while a drag runs. */
  const setGesture = useCallback((on: boolean) => brain().setGesture(on), [brain])

  /** "Help me": a hint about `focusItem` (the item last touched), or the next missing step. */
  const ask = useCallback(
    (focusItem: string | null) => {
      if (mode !== 'off') speak(brain().ask(getBench(), focusItem, Date.now()), true)
    },
    [mode, brain, speak, getBench],
  )

  const setEnabled = useCallback(async (value: boolean) => {
    setEnabledState(value)
    try {
      setEnabledState(await saveCoachSetting(value))
    } catch {
      // Keep the child's choice for this screen; it is saved again the next time they switch it.
    }
  }, [])

  return useMemo(
    () => ({ mode, enabled, lines, last: lines.at(-1) ?? null, outcome, activity, say, setGesture, ask, setEnabled }),
    [mode, enabled, lines, outcome, activity, say, setGesture, ask, setEnabled],
  )
}

export type LabCoach = ReturnType<typeof useLabCoach>
