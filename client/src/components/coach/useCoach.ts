import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { askCoach, saveCoachSetting } from '../../api/coach'
import { type CoachPose, type CoachReply, type ContentLang, type Fact } from '../../api/types'
import { useI18n } from '../../i18n'
import { type TranslateParams } from '../../i18n/languages'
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
export type CoachNotice = { tone: 'error' | 'warn' | 'ok'; text: string }

export type CoachMessage = {
  notice: CoachNotice | null
  text: string | null
  tone: CoachTone
  pose: CoachPose
  asked: boolean
  focusKey: string | null
}

export type CoachLook = 'idle' | 'watching' | 'thinking' | 'point' | 'nod' | 'ask' | 'warn' | 'cheer'

const LOOK_OF: Record<CoachPose, CoachLook> = { point: 'point', nod: 'nod', shake: 'warn', hop: 'cheer', think: 'ask' }

/** What a brain decided to say, in words: the template, and how to ask the server for better ones (or null). */
export type Spoken = {
  text: string
  params: TranslateParams
  tone: CoachTone
  pose: CoachPose
  focusKey: string | null
  ask: ((recent: string[], signal: AbortSignal) => Promise<CoachReply>) | null
}

type CoreOptions = {
  slug: string
  attempt: number
  initialEnabled: boolean
  playing: boolean
  /** Called every second while playing and not off: what the brain says now, or null. */
  tick: () => Spoken | null
}

const hiddenKey = (slug: string) => `our-summer:coach-hidden:${slug}`
function readHidden(slug: string) {
  try {
    return sessionStorage.getItem(hiddenKey(slug)) === '1'
  } catch {
    return false
  }
}

/**
 * Pin's voice, the same on the case board and the lab bench: on / hidden / off, the bubble and how long it stays,
 * the "thinking" wait for the server's words (template after ANSWER_WAIT_MS), and the look of the figure. The brain
 * (what to say and when) is the caller's: `useCoach` for a case, `useLabCoach` for an experiment.
 */
export function useCoachCore({ slug, attempt, initialEnabled, playing, tick }: CoreOptions) {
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
  const [gesture, setGestureLook] = useState(false)
  const [pinned, setPinned] = useState(false)
  const mode: CoachMode = !enabled ? 'off' : hidden ? 'hidden' : 'on'

  const recentRef = useRef<{ attempt: number; ids: string[] }>({ attempt, ids: [] })
  const pendingRef = useRef<AbortController | null>(null)

  const deliver = useCallback(
    (spoken: Spoken | null, asked = false, notice: CoachNotice | null = null) => {
      if (!spoken) return
      const template: CoachMessage = {
        notice,
        text: spoken.text,
        tone: spoken.tone,
        pose: spoken.pose,
        asked,
        focusKey: spoken.focusKey,
      }
      pendingRef.current?.abort()
      const ask = spoken.ask
      if (!ask) {
        setThinking(false)
        setMessage(template)
        return
      }
      const controller = new AbortController()
      pendingRef.current = controller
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
      void ask(recent, controller.signal).then((reply) => {
        if (settled || controller.signal.aborted) return
        settled = true
        window.clearTimeout(fallback)
        setThinking(false)
        if (reply.source === 'llm') {
          recentRef.current = { attempt, ids: [...recent, reply.id].slice(-RECENT) }
          setMessage({ ...template, text: fillText(reply.text, spoken.params), pose: reply.pose })
        } else {
          setMessage(template)
        }
      })
    },
    [attempt, setMessage],
  )

  /** A rule's message (warning, error, "Fixed!") with nothing for the brain to add. */
  const notify = useCallback(
    (notice: CoachNotice) => {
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
    },
    [setMessage],
  )

  /** After a move that went through: an answer or a notice has done its job. */
  const settle = useCallback(() => setMessage((m) => (m && (m.asked || m.notice) ? null : m)), [setMessage])

  const tickRef = useRef(tick)
  useLayoutEffect(() => {
    tickRef.current = tick
  })
  useEffect(() => {
    if (!playing || mode === 'off') return
    const id = window.setInterval(() => deliver(tickRef.current()), TICK_MS)
    return () => window.clearInterval(id)
  }, [playing, mode, deliver])

  useEffect(() => {
    if (!message || message.asked || message.notice?.tone === 'error' || pinned || thinking) return
    const length = (message.text?.length ?? 0) + (message.notice?.text.length ?? 0)
    const id = window.setTimeout(() => setMessage(null), BUBBLE_BASE_MS + BUBBLE_PER_CHAR_MS * length)
    return () => window.clearTimeout(id)
  }, [message, pinned, thinking, setMessage])

  useEffect(() => () => pendingRef.current?.abort(), [])

  const dismiss = useCallback(() => setMessage(null), [setMessage])

  const setHidden = useCallback(
    (value: boolean) => {
      setHiddenState(value)
      if (value) setMessage(null)
      try {
        if (value) sessionStorage.setItem(hiddenKey(slug), '1')
        else sessionStorage.removeItem(hiddenKey(slug))
      } catch {
        // Private windows may refuse storage; the choice then lasts for this page only.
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
      } catch (err) {
        // Keep the child's choice for this page; it is saved again the next time they switch it.
        console.error('Could not save the coach setting', err)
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
      deliver,
      notify,
      settle,
      setGestureLook,
      dismiss,
      setHidden,
      setEnabled,
      setPinned,
    }),
    [mode, enabled, hidden, message, thinking, look, deliver, notify, settle, dismiss, setHidden, setEnabled],
  )
}

export type CoachCore = ReturnType<typeof useCoachCore>

type Options = {
  slug: string
  lang: ContentLang
  attempt: number
  model: SimModel
  tx: SimText
  initialEnabled: boolean
  playing: boolean
  getBoard: () => Fact[]
}

/** Pin on the case board: `CoachBrain` decides, the templates in `coachText.ts` speak, the server may reword. */
export function useCoach({ slug, lang, attempt, model, tx, initialEnabled, playing, getBoard }: Options) {
  const { t } = useI18n()

  const brainRef = useRef<CoachBrain | null>(null)
  const brainFor = useRef<{ model: SimModel; attempt: number } | null>(null)
  const brain = useCallback(() => {
    if (!brainRef.current || brainFor.current?.model !== model || brainFor.current.attempt !== attempt) {
      brainRef.current = new CoachBrain(model, performance.now())
      brainFor.current = { model, attempt }
    }
    return brainRef.current
  }, [model, attempt])

  const speak = useCallback(
    (decision: Decision | null): Spoken | null => {
      if (!decision) return null
      const params = coachParams(model, tx, decision)
      return {
        text: t(templateKey(model, decision), params),
        params,
        tone: decision.kind,
        pose: templatePose(decision),
        focusKey: decision.focusKey,
        ask: needsModel(decision)
          ? (recent, signal) => askCoach(slug, coachRequest(model, getBoard(), decision, { lang, attempt, recent }), signal)
          : null,
      }
    },
    [model, tx, t, slug, getBoard, lang, attempt],
  )

  const core = useCoachCore({
    slug,
    attempt,
    initialEnabled,
    playing,
    tick: () => speak(brain().tick(getBoard(), performance.now())),
  })
  const { mode, deliver, notify, settle, setGestureLook } = core

  useEffect(() => {
    brain().mode = mode
  }, [brain, mode])

  const outcome = useCallback(
    (board: Fact[], intent: Intent, result: Outcome, notice: CoachNotice | null) => {
      const decision = brain().outcome(board, intent, result, performance.now())
      if (mode === 'off') return
      if (decision) deliver(speak(decision), false, notice)
      else if (notice) notify(notice)
      else if (result.kind === 'applied') settle()
    },
    [brain, deliver, speak, notify, settle, mode],
  )

  const aim = useCallback(
    (held: string | null, wrong: Fact | null) => {
      brain().aimAt(held, wrong, performance.now())
      setGestureLook(held !== null)
    },
    [brain, setGestureLook],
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
    (focusDevice: string | null) => {
      if (mode === 'off') return
      deliver(speak(brain().ask(getBoard(), focusDevice, performance.now())), true)
    },
    [mode, brain, deliver, speak, getBoard],
  )

  return useMemo(() => ({ ...core, outcome, aim, setGesture, activity, ask }), [core, outcome, aim, setGesture, activity, ask])
}

export type Coach = ReturnType<typeof useCoach>
