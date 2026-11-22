// Feeds the mission's events into Pin's brain, asks the server for words, and times the bubble.
// The student never waits more than 1.5 s: after that the template shows and a late answer is ignored.
// See docs/specs/practice-coach.md.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { askCoach, saveCoachSetting } from '../../api/coach'
import { type CoachPose, type ContentLang, type Fact } from '../../api/types'
import { useI18n } from '../../i18n'
import { type Intent, type Outcome, type SimModel } from '../simulation/simulation'
import { type SimText } from '../simulation/simText'
import { CoachBrain, type CoachMode, type Decision } from './coach'
import { coachParams, coachRequest, fillText, needsModel, templateKey, templatePose } from './coachText'

export const ANSWER_WAIT_MS = 1500
const TICK_MS = 1000
const BUBBLE_BASE_MS = 8000
const BUBBLE_PER_CHAR_MS = 60
const RECENT = 3

export type CoachTone = 'guide' | 'warn' | 'cheer'
/** The result of the student's action: an error, a refused action, or "Fixed!". Pin says it instead of a banner. */
export type CoachNotice = { tone: 'error' | 'warn' | 'ok'; text: string }

export type CoachMessage = {
  /** What the last action did, shown first */
  notice: CoachNotice | null
  /** Pin's own hint, warning or cheer; null while it is being written, or when there is only a notice */
  text: string | null
  tone: CoachTone
  pose: CoachPose
  asked: boolean
  focusKey: string | null
}

/** What Pin's body shows. */
export type CoachLook = 'idle' | 'watching' | 'thinking' | 'point' | 'nod' | 'ask' | 'warn' | 'cheer'

const LOOK_OF: Record<CoachPose, CoachLook> = { point: 'point', nod: 'nod', shake: 'warn', hop: 'cheer', think: 'ask' }

type Options = {
  slug: string
  lang: ContentLang
  attempt: number
  model: SimModel
  tx: SimText
  initialEnabled: boolean
  /** The mission timer counts: idle time is measured only then */
  playing: boolean
  getBoard: () => Fact[]
}

const hiddenKey = (slug: string) => `our-summer:coach-hidden:${slug}`
function readHidden(slug: string) {
  try {
    return sessionStorage.getItem(hiddenKey(slug)) === '1'
  } catch {
    return false
  }
}

export function useCoach({ slug, lang, attempt, model, tx, initialEnabled, playing, getBoard }: Options) {
  const { t } = useI18n()
  const [enabled, setEnabledState] = useState(initialEnabled)
  const [hidden, setHiddenState] = useState(() => readHidden(slug))
  const [said, setSaid] = useState<{ attempt: number; message: CoachMessage } | null>(null)
  const message = said?.attempt === attempt ? said.message : null
  const setMessage = useCallback(
    (next: CoachMessage | null | ((m: CoachMessage | null) => CoachMessage | null)) =>
      setSaid((prev) => {
        const current = prev?.attempt === attempt ? prev.message : null
        const value = typeof next === 'function' ? next(current) : next
        return value ? { attempt, message: value } : null
      }),
    [attempt],
  )
  const [thinking, setThinking] = useState(false)
  const [gesture, setGestureState] = useState(false)
  const [pinned, setPinned] = useState(false)
  const mode: CoachMode = !enabled ? 'off' : hidden ? 'hidden' : 'on'

  const brainRef = useRef<CoachBrain | null>(null)
  const brainFor = useRef<{ model: SimModel; attempt: number } | null>(null)
  const brain = useCallback(() => {
    // A new brain per case and attempt: **Start again** forgets everything.
    if (!brainRef.current || brainFor.current?.model !== model || brainFor.current.attempt !== attempt) {
      brainRef.current = new CoachBrain(model, performance.now())
      brainFor.current = { model, attempt }
    }
    return brainRef.current
  }, [model, attempt])

  useEffect(() => {
    brain().mode = mode
  }, [brain, mode])

  // **Start again** clears the bubble and the recent messages: both belong to an attempt.
  const recentRef = useRef<{ attempt: number; ids: string[] }>({ attempt, ids: [] })
  const pendingRef = useRef<AbortController | null>(null)

  const deliver = useCallback(
    (decision: Decision | null, asked = false, notice: CoachNotice | null = null) => {
      if (!decision) return
      const params = coachParams(model, tx, decision)
      const template: CoachMessage = {
        notice,
        text: t(templateKey(model, decision), params),
        tone: decision.kind,
        pose: templatePose(decision),
        asked,
        focusKey: decision.focusKey,
      }
      pendingRef.current?.abort()
      if (!needsModel(decision)) {
        setThinking(false)
        setMessage(template)
        return
      }
      const controller = new AbortController()
      pendingRef.current = controller
      // The notice shows at once; Pin's own words follow (thinking dots meanwhile).
      setMessage({ ...template, text: null })
      setThinking(true)
      let settled = false
      const fallback = window.setTimeout(() => {
        if (settled) return
        settled = true
        setThinking(false)
        setMessage(template)
      }, ANSWER_WAIT_MS)
      const recent = recentRef.current.attempt === attempt ? recentRef.current.ids : []
      const body = coachRequest(model, getBoard(), decision, { lang, attempt, recent })
      void askCoach(slug, body, controller.signal).then((reply) => {
        if (settled || controller.signal.aborted) return
        settled = true
        window.clearTimeout(fallback)
        setThinking(false)
        if (reply.source === 'llm') {
          recentRef.current = { attempt, ids: [...recent, reply.id].slice(-RECENT) }
          setMessage({ ...template, text: fillText(reply.text, params), pose: reply.pose })
        } else {
          setMessage(template)
        }
      })
    },
    [model, tx, t, getBoard, lang, attempt, slug, setMessage],
  )

  // Idle and hover checks, about once a second while the timer counts.
  useEffect(() => {
    if (!playing || mode === 'off') return
    const id = window.setInterval(() => deliver(brain().tick(getBoard(), performance.now())), TICK_MS)
    return () => window.clearInterval(id)
  }, [playing, mode, brain, deliver, getBoard])

  // The bubble closes by itself, unless the pointer or focus is on it. Asked-for hints and errors
  // stay until the next action (an error stays red on the board until it is fixed, too).
  useEffect(() => {
    if (!message || message.asked || message.notice?.tone === 'error' || pinned || thinking) return
    const length = (message.text?.length ?? 0) + (message.notice?.text.length ?? 0)
    const id = window.setTimeout(() => setMessage(null), BUBBLE_BASE_MS + BUBBLE_PER_CHAR_MS * length)
    return () => window.clearTimeout(id)
  }, [message, pinned, thinking, setMessage])

  useEffect(() => () => pendingRef.current?.abort(), [])

  // ---------- Events from the mission ----------

  /** An action's result. `notice` is its error, warning or "Fixed!", which Pin says instead of a banner. */
  const outcome = useCallback(
    (board: Fact[], intent: Intent, result: Outcome, notice: CoachNotice | null) => {
      const decision = brain().outcome(board, intent, result, performance.now())
      if (mode === 'off') return
      if (decision) {
        deliver(decision, false, notice)
        return
      }
      if (notice) {
        pendingRef.current?.abort()
        setThinking(false)
        setMessage({
          notice,
          text: null,
          tone: notice.tone === 'ok' ? 'cheer' : 'warn',
          pose: notice.tone === 'ok' ? 'nod' : 'shake',
          asked: false,
          focusKey: null,
        })
        return
      }
      // Like the old feedback box, the last action's message clears with the next one; so does an asked-for hint.
      if (result.kind === 'applied') setMessage((m) => (m && (m.asked || m.notice) ? null : m))
    },
    [brain, deliver, setMessage, mode],
  )

  /** A drag or cable: what is held and the wrong fact a drop here would make. Null held = it ended. */
  const aim = useCallback(
    (held: string | null, wrong: Fact | null) => {
      brain().aimAt(held, wrong, performance.now())
      setGestureState(held !== null)
    },
    [brain],
  )

  const setGesture = useCallback(
    (on: boolean) => {
      brain().setGesture(on)
      setGestureState(on)
    },
    [brain],
  )

  const activity = useCallback(() => brain().activity(performance.now()), [brain])

  const ask = useCallback(
    (focusDevice: string | null) => {
      if (mode === 'off') return
      deliver(brain().ask(getBoard(), focusDevice, performance.now()), true)
    },
    [mode, brain, deliver, getBoard],
  )

  const dismiss = useCallback(() => setMessage(null), [setMessage])

  const setHidden = useCallback(
    (value: boolean) => {
      setHiddenState(value)
      if (value) setMessage(null)
      try {
        if (value) sessionStorage.setItem(hiddenKey(slug), '1')
        else sessionStorage.removeItem(hiddenKey(slug))
      } catch {
        // storage unavailable: the choice lasts until reload
      }
    },
    [slug, setMessage],
  )

  const setEnabled = useCallback(
    async (value: boolean) => {
      setEnabledState(value)
      if (!value) setMessage(null)
      try {
        setEnabledState(await saveCoachSetting(value))
      } catch {
        // Kept for this page; it is saved next time it changes.
      }
    },
    [setMessage],
  )

  const look: CoachLook = thinking ? 'thinking' : message ? LOOK_OF[message.pose] : gesture ? 'watching' : 'idle'

  return useMemo(
    () => ({
      mode,
      enabled,
      hidden,
      message,
      thinking,
      look,
      outcome,
      aim,
      setGesture,
      activity,
      ask,
      dismiss,
      setHidden,
      setEnabled,
      setPinned,
    }),
    [mode, enabled, hidden, message, thinking, look, outcome, aim, setGesture, activity, ask, dismiss, setHidden, setEnabled],
  )
}

export type Coach = ReturnType<typeof useCoach>
