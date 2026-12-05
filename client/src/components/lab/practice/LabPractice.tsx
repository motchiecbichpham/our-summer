import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useNavigate } from 'react-router'
import { fetchLabSession, restartLab, saveBench, sendLabTick } from '../../../api/labPractice'
import { SignInRequiredError } from '../../../api/practice'
import { postPrediction, postWhatIf } from '../../../api/learning'
import {
  type LabFact,
  type LabLearning,
  type LabProgress,
  type LabRef,
  type LabSession,
  type StarResult,
  type WhatIfResult,
  type WhatIfView,
} from '../../../api/types'
import { onBeforeSignOut } from '../../../auth/beforeSignOut'
import { useAuth } from '../../../auth/useSession'
import { useI18n, type MessageKey } from '../../../i18n'
import type { BenchView, CameraView, LabBench } from '../../../three/lab/LabBench'
import { CoachCorner } from '../../coach/CoachCorner'
import { useLabCoach } from '../../coach/useLabCoach'
import { FeedbackBox, type FeedbackView } from '../../simulation/FeedbackBox'
import { RestartScreen } from '../../simulation/RestartScreen'
import { useActiveTimer } from '../../simulation/useActiveTimer'
import { SafetyCallout } from '../detail/SafetyCallout'
import { GuessCard } from '../learning/GuessCard'
import { lastGoalStep } from '../learning/learningDisplay'
import { WhatIfResultCard } from '../learning/WhatIfResultCard'
import { BenchMirror, type MirrorEntry } from './BenchMirror'
import { BenchSync, type BenchSyncHandlers } from './benchSync'
import { ItemTooltip, ItemTipBody, type ItemTip } from './ItemTooltip'
import { LabActionMenu, type LabMenuItem } from './LabActionMenu'
import { LabBar } from './LabBar'
import {
  addActionFor,
  addsIn,
  allRefs,
  apply,
  contentsOf,
  hasRole,
  initialBench,
  isDone,
  isPlaced,
  isSpot,
  isWrong,
  itemOf,
  leadReaction,
  menuOptions,
  occupantOf,
  onShelf,
  parseRef,
  pickTargets,
  placedWith,
  placeOf,
  problemCount,
  refKey,
  sameRef,
  tickedSteps,
  tintOf,
  toPlaceTarget,
  totalIn,
  type LabIntent,
  type LabModel,
  type MenuAction,
  type ReactionState,
  whatIfOutcome,
} from './labBench'
import { LabCompletionDialog } from './LabCompletionDialog'
import { LabDialog } from './LabDialog'
import { LabIntro } from './LabIntro'
import { labText } from './labText'
import { Shelf, type ShelfTile } from './Shelf'
import { StepsPanel, type ContentsView } from './StepsPanel'
import { WhatHappenedCard } from './WhatHappenedCard'

type Phase = 'intro' | 'restart' | 'guess' | 'playing' | 'finishing' | 'explain' | 'done'
type Point = { x: number; y: number }

const NO_HANDLERS: BenchSyncHandlers = {
  save: () => Promise.reject(new Error('BenchSync is not ready')),
  getBench: () => [],
  onSaved: () => {},
  onConflict: () => {},
  onFailed: () => {},
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const THUMB = { width: 96, height: 72 }
const HOVER_DELAY_MS = 300
const TOAST_MS = 4000
const DRAG_THRESHOLD = 6
const POUR_MS = 600
const FINISH_MS = 2600
const SHELF = 'shelf'

const unitsIn = (bench: LabFact[], container: LabRef, substance: string) =>
  addsIn(bench, container).find((f) => f.subject.item === substance)?.units ?? 0

const freeSpotNear = (bench: LabFact[]) =>
  (['table-right', 'table-left', 'table-back-right', 'table-back-left', 'table-centre'] as const).find(
    (spot) => !occupantOf(bench, { spot }),
  ) ?? 'table-right'

type Menu = {
  ref: LabRef
  at: Point
  up: boolean
  mode:
    | { kind: 'menu' }
    | { kind: 'pick'; action: 'place' | 'add' }
    | { kind: 'stepper'; container: LabRef }
}

type Press = {
  source: { kind: 'shelf'; slug: string } | { kind: 'bench'; key: string }
  x: number
  y: number
  id: number
  dragging: boolean
  over: string | null
  pour: { timer: number; poured: number } | null
}

/** A What if run (docs/specs/lab-learning-loop.md, 4.3): `session` already holds the changed rules. */
export type WhatIfRun = {
  view: WhatIfView
  guess: string
  /** The names of the items this What if takes off the shelf. */
  removed: string[]
  onExit: () => void
}

type LabPracticeProps = {
  session: LabSession
  again: boolean
  onAgainHandled: () => void
  /** Set for a What if: a sandbox bench, no saves, no timer, no coach. */
  whatIf?: WhatIfRun | null
  /** From the completion dialog: start a What if. */
  onWhatIf?: (whatIf: WhatIfView, guessOptionId: string) => void
}

export function LabPractice({ session, again, onAgainHandled, whatIf = null, onWhatIf }: LabPracticeProps) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const { slug } = session.experiment

  const model: LabModel = useMemo(
    () => ({ items: session.items, start: session.start, goal: session.goal, reactions: session.reactions }),
    [session],
  )
  const tx = useMemo(() => labText(t, lang, model), [t, lang, model])

  const initialProgress = session.progress
  const [progress, setProgress] = useState<LabProgress>(initialProgress)
  // The stars of the save that finished this attempt; only that save has them, so a reload shows none.
  const [stars, setStars] = useState<StarResult | null>(null)
  const [bench, setBenchState] = useState<LabFact[]>(() => initialBench(model, initialProgress.bench))
  const benchRef = useRef(bench)
  const setBench = useCallback((next: LabFact[]) => {
    benchRef.current = next
    setBenchState(next)
  }, [])
  const [mistakes, setMistakes] = useState(initialProgress.mistakes)
  const [phase, setPhase] = useState<Phase>(() =>
    whatIf
      ? 'playing'
      : again
      ? 'restart'
      : initialProgress.attemptFinishedAt
        ? 'done'
        : initialProgress.bench === null && initialProgress.activeSeconds === 0
          ? 'intro'
          : 'playing',
  )
  const phaseRef = useRef(phase)
  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  const [feedback, setFeedback] = useState<FeedbackView>(null)
  const [toast, setToast] = useState<string | null>(() =>
    !again && !initialProgress.attemptFinishedAt && (initialProgress.bench !== null || initialProgress.activeSeconds > 0)
      ? t('labPractice.welcomeBack')
      : null,
  )
  const [offline, setOffline] = useState(false)
  const [restartPending, setRestartPending] = useState(false)
  const [stepsOpen, setStepsOpen] = useState(false)
  const [safetyOpen, setSafetyOpen] = useState(false)
  /** Where "Not now" on the "Start again?" screen goes back to; null after `?again=1` (back to Practice). */
  const [restartFrom, setRestartFrom] = useState<Phase | null>(null)
  const [menu, setMenu] = useState<Menu | null>(null)
  const menuRef = useRef(menu)
  useEffect(() => {
    menuRef.current = menu
  }, [menu])
  const [tooltip, setTooltip] = useState<{ key: string; at: Point } | null>(null)
  const [hand, setHandState] = useState<string | null>(null)
  const handRef = useRef(hand)
  const setHand = useCallback((next: string | null) => {
    handRef.current = next
    setHandState(next)
  }, [])
  const [pointer, setPointer] = useState<Point | null>(null)
  const [ghost, setGhost] = useState<{ slug: string; x: number; y: number; over: string | null } | null>(null)
  const [pouring, setPouring] = useState<{ x: number; y: number; units: number; slug: string } | null>(null)
  const [glow, setGlow] = useState<string[]>([])
  const [highlight, setHighlight] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [reactionText, setReactionText] = useState<string | null>(null)

  // The guess before the last step (docs/specs/lab-learning-loop.md, FR-4), and a What if's saved result.
  const [prediction, setPrediction] = useState<LabLearning['prediction']>(session.learning.prediction)
  const [guessBusy, setGuessBusy] = useState(false)
  const pendingAdd = useRef<LabIntent | null>(null)
  /** The attempt the guess was made in, read by `perform` at once (state would lag a render behind). */
  const guessedAttempt = useRef<number | null>(session.learning.prediction?.guessedInAttempt ?? null)
  const lastStep = useMemo(() => lastGoalStep(model.goal), [model])
  const [whatIfResult, setWhatIfResult] = useState<{ result: WhatIfResult | null; failed: boolean }>({ result: null, failed: false })

  const [benchApi, setBenchApi] = useState<LabBench | null>(null)
  const benchApiRef = useRef<LabBench | null>(null)
  useEffect(() => {
    benchApiRef.current = benchApi
  }, [benchApi])
  const [webgl, setWebgl] = useState<'loading' | 'ready' | 'none'>('loading')
  const [thumbs, setThumbs] = useState<Record<string, string>>({})

  const [sync] = useState(() => new BenchSync(NO_HANDLERS, initialProgress.benchVersion))
  const mainRef = useRef<HTMLDivElement>(null)
  const workRef = useRef<HTMLDivElement>(null)
  const benchElRef = useRef<HTMLDivElement>(null)
  /** The item last touched: what "Help me" is about when nothing is open. */
  const lastItemRef = useRef<string | null>(null)
  const hoverTimer = useRef<number | undefined>(undefined)
  const pressRef = useRef<Press | null>(null)
  const suppressClick = useRef(false)
  const lastTile = useRef<HTMLElement | null>(null)

  const onSignInLost = useCallback(() => {
    void refresh()
  }, [refresh])

  // --- Time and saves (as the case simulation) ---

  const reloadRef = useRef<() => void>(() => {})
  const sendTime = useCallback(
    async (seconds: number) => {
      try {
        const result = await sendLabTick(slug, seconds)
        setOffline(false)
        if (sync.isBehind(result.benchVersion)) reloadRef.current()
      } catch (err) {
        if (err instanceof SignInRequiredError) onSignInLost()
        else setOffline(true)
        throw err
      }
    },
    [slug, sync, onSignInLost],
  )
  const running = phase === 'playing' && !whatIf
  const { timer, seconds, refresh: refreshTime } = useActiveTimer(running, sendTime)

  // Pin, the case coach, on the bench (docs/specs/experiment-practice.md, "Pin, the coach, in the lab").
  const getBench = useCallback(() => benchRef.current, [])
  const coach = useLabCoach({
    slug,
    attempt: progress.attempt,
    model,
    tx,
    stepCount: session.steps.length,
    initialEnabled: session.coachEnabled && !whatIf,
    playing: running,
    getBench,
  })

  const openedWith = initialProgress.activeSeconds
  useLayoutEffect(() => {
    timer.reset(openedWith)
    refreshTime()
  }, [timer, openedWith, refreshTime])

  const applyServer = useCallback(
    (p: LabProgress) => {
      setBench(initialBench(model, p.bench))
      sync.reset(p.benchVersion)
      setProgress(p)
      setMistakes(p.mistakes)
      timer.reset(p.activeSeconds)
      refreshTime()
      setHand(null)
      if (p.attemptFinishedAt) setPhase('done')
    },
    [model, setBench, sync, timer, refreshTime, setHand],
  )

  useEffect(() => {
    reloadRef.current = () => {
      fetchLabSession(slug, lang)
        .then((s) => {
          if (s.progress.benchVersion === sync.version) return
          applyServer(s.progress)
          setToast(t('labPractice.reloaded'))
        })
        .catch((err: unknown) => {
          if (err instanceof SignInRequiredError) onSignInLost()
        })
    }
  }, [slug, lang, sync, applyServer, t, onSignInLost])

  const finishShown = useRef(false)
  useLayoutEffect(() => {
    sync.setHandlers({
      save: (body) => saveBench(slug, body, lang),
      getBench: () => benchRef.current,
      onSaved: (result) => {
        setProgress(result.progress)
        setMistakes(result.progress.mistakes)
        timer.sync(result.progress.activeSeconds)
        refreshTime()
        setOffline(false)
        // The finishing move usually set `finishShown` already (the bench is done locally), so the stars are kept
        // whenever the save brings them, not only when this save is what shows the finish.
        if (result.stars) setStars(result.stars)
        if (result.done && !finishShown.current) {
          finishShown.current = true
          setPhase((p) => (p === 'playing' ? 'finishing' : p))
        } else if (!result.done) {
          setPhase((p) => (p === 'finishing' ? 'playing' : p))
        }
      },
      onConflict: (fresh) => {
        applyServer(fresh)
        setToast(t('labPractice.reloaded'))
        setPhase(fresh.attemptFinishedAt ? 'done' : 'playing')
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
    const every = window.setInterval(retry, 5000)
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

  // "Finishing": the reaction plays fully, then "What happened?".
  useEffect(() => {
    if (phase !== 'finishing') return
    const id = window.setTimeout(() => setPhase('explain'), reducedMotion() ? 0 : FINISH_MS)
    return () => window.clearTimeout(id)
  }, [phase])

  // --- Doing things ---

  const playReaction = useCallback(
    (container: LabRef, before: ReactionState | null, next: LabFact[], instant = false) => {
      const after = leadReaction(model, next, container)
      if (!after) return
      // Reactions use up their inputs: the same one again plays weaker.
      const strength = before && before.reaction === after.reaction && before.strength === after.strength ? 'weak' : after.strength
      benchApiRef.current?.react(refKey(container), after.reaction.effect, strength, after.tint, instant)
      setReactionText(tx.effect({ ...after, strength }))
    },
    [model, tx],
  )

  const perform = useCallback(
    (intent: LabIntent): 'applied' | 'warning' | 'ignored' => {
      if (phaseRef.current !== 'playing') return 'ignored'
      if (
        !whatIf &&
        intent.kind === 'add' &&
        prediction &&
        guessedAttempt.current !== progress.attempt &&
        model.goal.some(
          (g) => g.action === 'add' && g.step === lastStep && g.subject === intent.substance && g.target === intent.container.item,
        )
      ) {
        // The first add of the last step: ask for the guess first, then do the add.
        pendingAdd.current = intent
        setPhase('guess')
        setHand(null)
        return 'ignored'
      }
      const before = benchRef.current
      const outcome = apply(model, before, intent)
      if (outcome.kind === 'ignored') return 'ignored'
      lastItemRef.current =
        intent.kind === 'add' ? intent.substance : intent.kind === 'place' || intent.kind === 'put_back' ? intent.item.item : intent.container.item
      if (outcome.kind === 'warning') {
        const notice = { tone: 'warn' as const, text: tx.warning(outcome.warning) }
        setFeedback(notice)
        benchApiRef.current?.flash(outcome.flash)
        coach.outcome(before, outcome, notice)
        return 'warning'
      }
      const container = intent.kind === 'add' || intent.kind === 'stir' || intent.kind === 'empty' ? intent.container : null
      const reactionBefore = container && intent.kind !== 'empty' ? leadReaction(model, before, container) : null
      setBench(outcome.bench)
      if (container) setSelected(refKey(container))
      else if ((intent.kind === 'place' || intent.kind === 'put_back') && hasRole(model, intent.item.item, 'container')) {
        setSelected(intent.kind === 'place' ? refKey(intent.item) : null)
      }
      const notice: FeedbackView = outcome.error
        ? { tone: 'error', text: tx.error(outcome.error) }
        : outcome.fixed
          ? { tone: 'ok', text: t('labPractice.fixed') }
          : null
      setFeedback(notice)
      if (outcome.error && !whatIf) setMistakes((m) => m + 1)
      coach.outcome(outcome.bench, outcome, notice)
      if (intent.kind === 'empty') setReactionText(null)
      if (intent.kind === 'stir') benchApiRef.current?.stir(refKey(intent.container))
      if (container && intent.kind !== 'empty') playReaction(container, reactionBefore, outcome.bench)
      if (whatIf) {
        // A What if is a sandbox: nothing is saved until its changed steps are done (docs/specs/lab-learning-loop.md).
        if (whatIfOutcome(outcome.bench, model, whatIf.view.watch)) {
          setPhase('finishing')
          setHand(null)
          postWhatIf(slug, whatIf.view.id, whatIf.guess, outcome.bench, lang)
            .then((result) => setWhatIfResult({ result, failed: false }))
            .catch(() => setWhatIfResult({ result: null, failed: true }))
        }
        return 'applied'
      }
      sync.record(timer.take())
      if (isDone(outcome.bench, model)) {
        finishShown.current = true
        setPhase('finishing')
        setHand(null)
      }
      void sync.save()
      return 'applied'
    },
    [model, tx, t, setBench, playReaction, sync, timer, setHand, coach, whatIf, prediction, progress.attempt, lastStep, slug, lang],
  )

  /** Adds one unit of a substance to a container, and keeps the substance in hand. */
  const addOne = useCallback(
    (substance: string, container: LabRef, keepInHand = true) => {
      const result = perform({ kind: 'add', substance, container })
      if (keepInHand) setHand(result === 'applied' && phaseRef.current === 'playing' ? substance : null)
      return result
    },
    [perform, setHand],
  )

  // --- Positions ---

  const fromBench = useCallback((p: Point): Point => {
    const work = workRef.current?.getBoundingClientRect()
    const el = benchElRef.current?.getBoundingClientRect()
    if (!work || !el) return p
    return { x: p.x + el.left - work.left, y: p.y + el.top - work.top }
  }, [])
  const fromElement = useCallback((el: HTMLElement, above = true): Point => {
    const work = workRef.current?.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    if (!work) return { x: 0, y: 0 }
    return { x: rect.left - work.left + rect.width / 2, y: (above ? rect.top : rect.bottom) - work.top }
  }, [])
  const fromClient = useCallback((x: number, y: number): Point => {
    const work = workRef.current?.getBoundingClientRect()
    return work ? { x: x - work.left, y: y - work.top } : { x, y }
  }, [])
  const clampX = (p: Point): Point => {
    const width = workRef.current?.clientWidth ?? 0
    return { x: Math.min(Math.max(p.x, 150), Math.max(150, width - 150)), y: p.y }
  }

  /** What is under a point: the shelf, a mirror button, a placed item, or a table spot. */
  const pickAt = useCallback((x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-lab-key]')
    if (el?.dataset.labKey) return el.dataset.labKey
    return benchApiRef.current?.pick(x, y) ?? null
  }, [])

  // --- Menu ---

  const closeMenu = useCallback(() => {
    setMenu(null)
    setGlow([])
    setHighlight(null)
  }, [])

  const openMenu = useCallback(
    (ref: LabRef, at: Point, up = false) => {
      if (phaseRef.current !== 'playing') return
      setTooltip(null)
      setHand(null)
      lastItemRef.current = ref.item
      coach.activity()
      setMenu({ ref, at: clampX(at), up, mode: { kind: 'menu' } })
    },
    [setHand, coach],
  )

  const shelfRef = (slug: string): LabRef =>
    onShelf(model, bench, slug)[0] ?? allRefs(model).find((r) => r.item === slug) ?? { item: slug, instance: 1 }

  const openFromShelf = (slug: string, tile: HTMLElement) => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    lastTile.current = tile
    // Open towards the room: below the tile when the shelf is at the top (desktop), above it when it is at the
    // bottom (phones). Opening upwards from the top shelf hid the menu under the header.
    const work = workRef.current?.getBoundingClientRect()
    const rect = tile.getBoundingClientRect()
    const up = !!work && rect.top - work.top > work.height / 2
    openMenu(shelfRef(slug), fromElement(tile, up), up)
  }

  const STEPPER_ROOM = 130
  /** Where the amount stepper opens: below the container on the bench (or its mirror button), kept inside the work area. */
  const stepperAt = (key: string): { at: Point; up: boolean } => {
    const below = benchApiRef.current?.screenBelow(key)
    const button = document.querySelector<HTMLElement>(`[data-lab-key="${key}"]`)
    const at = below ? fromBench(below) : button ? fromElement(button, false) : (menu?.at ?? { x: 0, y: 0 })
    const height = workRef.current?.clientHeight ?? Infinity
    // No room under it: open above the point instead.
    return at.y + STEPPER_ROOM > height ? { at: clampX(at), up: true } : { at: clampX(at), up: false }
  }

  const chooseMenu = (id: string) => {
    if (!menu) return
    const { ref } = menu
    if (menu.mode.kind === 'pick') {
      const action = menu.mode.action
      if (action === 'add') {
        const container = parseRef(id)
        const result = perform({ kind: 'add', substance: ref.item, container })
        if (result === 'applied' && phaseRef.current === 'playing') {
          // The stepper sits just under the container, not at the shelf tile (where it ends up off screen).
          setMenu({ ...menu, ...stepperAt(refKey(container)), mode: { kind: 'stepper', container } })
          setGlow([])
        } else if (result !== 'warning') closeMenu()
        return
      }
      perform({ kind: 'place', item: ref, target: toPlaceTarget(id) })
      closeMenu()
      return
    }
    const choice = id as MenuAction
    if (choice === 'place' || choice === 'add') {
      const targets = pickTargets(model, bench, ref, choice)
      setMenu({ ...menu, mode: { kind: 'pick', action: choice } })
      setGlow(targets.map((x) => x.key))
      return
    }
    if (choice === 'look') {
      closeMenu()
      benchApiRef.current?.lookAt(refKey(ref))
      return
    }
    perform(
      choice === 'put_back'
        ? { kind: 'put_back', item: ref }
        : choice === 'stir'
          ? { kind: 'stir', container: ref }
          : { kind: 'empty', container: ref },
    )
    closeMenu()
  }

  // --- Gestures: drag from the shelf or the bench, click, hold to pour ---

  // Window listeners for a press: stable functions that call the latest handlers.
  const gesture = useRef<{ move: (e: PointerEvent) => void; up: (e: PointerEvent) => void }>({ move: () => {}, up: () => {} })
  const [listeners] = useState(() => ({
    move: (e: PointerEvent) => gesture.current.move(e),
    up: (e: PointerEvent) => gesture.current.up(e),
  }))

  const stopPour = useCallback(() => {
    const p = pressRef.current
    if (p?.pour) window.clearInterval(p.pour.timer)
    if (p) p.pour = null
    setPouring(null)
  }, [])

  const dragTargets = useCallback(
    (source: Press['source']): string[] => {
      const b = benchRef.current
      if (source.kind === 'shelf' && hasRole(model, source.slug, 'substance')) {
        return placedWith(model, b, 'container').map(refKey)
      }
      const ref = source.kind === 'shelf' ? onShelf(model, b, source.slug)[0] : parseRef(source.key)
      if (!ref) return []
      const keys = pickTargets(model, b, ref, 'place').map((x) => x.key)
      if (hasRole(model, ref.item, 'stirrer')) keys.push(...placedWith(model, b, 'container').map(refKey))
      if (source.kind === 'bench') keys.push(SHELF)
      return keys
    },
    [model],
  )

  const drop = useCallback(
    (source: Press['source'], over: string | null, poured: number) => {
      const b = benchRef.current
      if (!over) return
      if (source.kind === 'shelf' && hasRole(model, source.slug, 'substance')) {
        if (over === SHELF) return
        if (isSpot(over) || !hasRole(model, parseRef(over).item, 'container')) {
          const notice = { tone: 'warn' as const, text: t('labWarn.into_container') }
          setFeedback(notice)
          coach.say(notice)
          return
        }
        const container = parseRef(over)
        const pours = itemOf(model, source.slug)?.unit === 'splash'
        if (pours && poured > 0) return
        addOne(source.slug, container, !pours)
        return
      }
      const ref = source.kind === 'shelf' ? onShelf(model, b, source.slug)[0] : parseRef(source.key)
      if (!ref) return
      if (over === SHELF) {
        if (source.kind === 'bench') perform({ kind: 'put_back', item: ref })
        return
      }
      if (!isSpot(over)) {
        const target = parseRef(over)
        if (sameRef(target, ref)) return
        if (hasRole(model, target.item, 'container') && hasRole(model, ref.item, 'stirrer')) {
          if (!isPlaced(b, ref)) perform({ kind: 'place', item: ref, target: { spot: freeSpotNear(b) } })
          perform({ kind: 'stir', container: target })
          return
        }
        // Dropping onto something that stands on a surface means onto that surface.
        const on = placeOf(b, target)
        if (!hasRole(model, target.item, 'surface') && on && 'item' in on) {
          perform({ kind: 'place', item: ref, target: on })
          return
        }
      }
      perform({ kind: 'place', item: ref, target: toPlaceTarget(over) })
    },
    [model, perform, addOne, t, coach],
  )

  const benchClick = useCallback(
    (key: string | null, x: number, y: number) => {
      const held = handRef.current
      if (held) {
        if (key && !isSpot(key) && hasRole(model, parseRef(key).item, 'container')) {
          addOne(held, parseRef(key))
          return
        }
        setHand(null)
        return
      }
      if (!key || isSpot(key) || key === SHELF) return
      const ref = parseRef(key)
      if (hasRole(model, ref.item, 'container')) setSelected(key)
      const at = benchApiRef.current?.screenOf(key)
      openMenu(ref, at ? fromBench(at) : fromClient(x, y))
    },
    [model, addOne, setHand, openMenu, fromBench, fromClient],
  )

  const handleMove = useCallback(
    (e: PointerEvent) => {
      const p = pressRef.current
      if (!p || e.pointerId !== p.id) return
      if (!p.dragging && Math.hypot(e.clientX - p.x, e.clientY - p.y) > DRAG_THRESHOLD) {
        if (phaseRef.current !== 'playing') return
        if (p.source.kind === 'shelf' && !hasRole(model, p.source.slug, 'substance') && !onShelf(model, benchRef.current, p.source.slug)[0]) {
          pressRef.current = null
          return
        }
        p.dragging = true
        coach.setGesture(true)
        setTooltip(null)
        closeMenu()
        setHand(null)
        setGlow(dragTargets(p.source))
      }
      if (!p.dragging) return
      const over = pickAt(e.clientX, e.clientY)
      const at = fromClient(e.clientX, e.clientY)
      const slugOf = p.source.kind === 'shelf' ? p.source.slug : parseRef(p.source.key).item
      setGhost({ slug: slugOf, x: at.x, y: at.y, over })
      setHighlight(over)
      // Pouring: a liquid held over a container pours one unit every 0.6 s.
      const pours = p.source.kind === 'shelf' && itemOf(model, p.source.slug)?.unit === 'splash'
      const overContainer = !!over && !isSpot(over) && over !== SHELF && hasRole(model, parseRef(over).item, 'container')
      if (pours && p.source.kind === 'shelf') {
        const substance = p.source.slug
        if (overContainer && over !== p.over) {
          stopPour()
          const container = parseRef(over)
          const pour = { timer: 0, poured: 0 }
          const step = () => {
            if (addOne(substance, container, false) === 'applied') {
              pour.poured++
              setPouring({ ...at, units: unitsIn(benchRef.current, container, substance), slug: substance })
            } else stopPour()
          }
          step()
          pour.timer = window.setInterval(step, POUR_MS)
          p.pour = pour
        } else if (!overContainer && p.pour) stopPour()
        if (p.pour) setPouring((cur) => (cur ? { ...cur, x: at.x, y: at.y } : cur))
      }
      p.over = over
    },
    [model, pickAt, fromClient, dragTargets, closeMenu, setHand, stopPour, addOne, coach],
  )

  const handleUp = useCallback(
    (e: PointerEvent) => {
      const p = pressRef.current
      if (!p || e.pointerId !== p.id) return
      pressRef.current = null
      window.removeEventListener('pointermove', listeners.move)
      window.removeEventListener('pointerup', listeners.up)
      window.removeEventListener('pointercancel', listeners.up)
      const poured = p.pour?.poured ?? 0
      if (p.pour) window.clearInterval(p.pour.timer)
      setPouring(null)
      setGhost(null)
      setGlow([])
      setHighlight(null)
      if (p.dragging) {
        coach.setGesture(false)
        // A drag released over its own tile also fires a click there; skip that one click only.
        if (p.source.kind === 'shelf') {
          suppressClick.current = true
          window.setTimeout(() => {
            suppressClick.current = false
          }, 0)
        }
        drop(p.source, pickAt(e.clientX, e.clientY), poured)
        return
      }
      if (p.source.kind === 'bench') benchClick(p.source.key, e.clientX, e.clientY)
    },
    [listeners, drop, pickAt, benchClick, coach],
  )

  useLayoutEffect(() => {
    gesture.current = { move: handleMove, up: handleUp }
  }, [handleMove, handleUp])

  useEffect(
    () => () => {
      window.removeEventListener('pointermove', listeners.move)
      window.removeEventListener('pointerup', listeners.up)
      window.removeEventListener('pointercancel', listeners.up)
      const p = pressRef.current
      if (p?.pour) window.clearInterval(p.pour.timer)
    },
    [listeners],
  )

  const startPress = (source: Press['source'], e: { clientX: number; clientY: number; pointerId: number }) => {
    if (phaseRef.current !== 'playing') return
    coach.activity()
    lastItemRef.current = source.kind === 'shelf' ? source.slug : parseRef(source.key).item
    pressRef.current = { source, x: e.clientX, y: e.clientY, id: e.pointerId, dragging: false, over: null, pour: null }
    window.addEventListener('pointermove', listeners.move)
    window.addEventListener('pointerup', listeners.up)
    window.addEventListener('pointercancel', listeners.up)
  }

  const shelfPress = (slug: string, e: ReactPointerEvent<HTMLButtonElement>) => {
    suppressClick.current = false
    startPress({ kind: 'shelf', slug }, e)
  }

  const benchPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !benchApiRef.current) return
    if ((e.target as HTMLElement).closest('button, [data-lab-key]')) return
    const key = benchApiRef.current.pick(e.clientX, e.clientY)
    if (key && !isSpot(key)) {
      startPress({ kind: 'bench', key }, e)
      return
    }
    benchClick(key, e.clientX, e.clientY)
  }

  const benchPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (handRef.current) setPointer(fromClient(e.clientX, e.clientY))
    if (pressRef.current || menuRef.current || e.pointerType !== 'mouse') return
    window.clearTimeout(hoverTimer.current)
    const key = benchApiRef.current?.pick(e.clientX, e.clientY) ?? null
    if (!key || isSpot(key)) {
      setTooltip(null)
      return
    }
    hoverTimer.current = window.setTimeout(() => {
      const at = benchApiRef.current?.screenOf(key)
      if (at) setTooltip({ key, at: fromBench(at) })
    }, HOVER_DELAY_MS)
  }

  // --- 3D ---

  useEffect(() => {
    const el = benchElRef.current
    if (!el) return
    let disposed = false
    let created: LabBench | null = null
    void (async () => {
      try {
        const { createLabBench } = await import('../../../three')
        if (disposed) return
        const made = await createLabBench(el, model.items, reducedMotion())
        if (disposed) {
          made.dispose()
          return
        }
        created = made
        setBenchApi(made)
        setWebgl('ready')
        const shots: Record<string, string> = {}
        for (const item of model.items) {
          const url = made.snapshot(item.hubDevice, THUMB.width, THUMB.height)
          if (url) shots[item.slug] = url
        }
        setThumbs(shots)
      } catch (err) {
        console.error(err)
        if (!disposed) setWebgl('none')
      }
    })()
    return () => {
      disposed = true
      created?.dispose()
      setBenchApi(null)
    }
  }, [model])

  const view: BenchView = useMemo(
    () => ({
      placed: bench.flatMap((f) =>
        f.action === 'place'
          ? [
              {
                key: refKey(f.subject),
                hubDevice: itemOf(model, f.subject.item)?.hubDevice ?? f.subject.item,
                at: 'spot' in f.target ? { spot: f.target.spot } : { on: refKey(f.target) },
              },
            ]
          : [],
      ),
      containers: placedWith(model, bench, 'container').map((c) => {
        const lines = contentsOf(model, bench, c)
        return {
          key: refKey(c),
          fill: totalIn(bench, c) / (itemOf(model, c.item)?.capacity ?? 1),
          tint: tintOf(model, bench, c),
          powder: lines.length > 0 && lines.every((l) => itemOf(model, l.item)?.form === 'powder'),
          wrong: isWrong(model, bench, c),
        }
      }),
      glow,
      highlight,
    }),
    [model, bench, glow, highlight],
  )

  useEffect(() => {
    benchApi?.setState(view)
  }, [benchApi, view])

  // A reload shows the reactions already in each container in their end state.
  const shownOnLoad = useRef(false)
  useEffect(() => {
    if (!benchApi || shownOnLoad.current) return
    shownOnLoad.current = true
    for (const c of placedWith(model, benchRef.current, 'container')) playReaction(c, null, benchRef.current, true)
  }, [benchApi, model, playReaction])

  // --- Keyboard ---

  const askHelp = () => coach.ask(menu?.ref.item ?? hand ?? lastItemRef.current)
  const askHelpRef = useRef(askHelp)
  useLayoutEffect(() => {
    askHelpRef.current = askHelp
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && phaseRef.current === 'playing' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        askHelpRef.current()
        return
      }
      if (e.key !== 'Escape') return
      if (menuRef.current) closeMenu()
      setHand(null)
      setTooltip(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeMenu, setHand])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(id)
  }, [toast])

  const screenOfKey = useCallback(
    (key: string): Point | null => {
      const at = benchApi?.screenOf(key)
      const el = benchElRef.current?.getBoundingClientRect()
      return at && el ? { x: at.x + el.left, y: at.y + el.top } : null
    },
    [benchApi],
  )

  // What Pin points at glows on the bench for a moment.
  const focusKey = coach.message?.focusKey ?? null
  useEffect(() => {
    if (!focusKey || menuRef.current) return
    setHighlight(focusKey)
    const id = window.setTimeout(() => {
      if (!menuRef.current && !pressRef.current) setHighlight(null)
    }, 3000)
    return () => window.clearTimeout(id)
  }, [focusKey])

  // Below 1024px Pin sits just above where the bench ends (the feedback line and, on phones, the shelf).
  useLayoutEffect(() => {
    const main = mainRef.current
    const benchEl = benchElRef.current
    if (!main || !benchEl) return
    const place = () => {
      const gap = main.getBoundingClientRect().bottom - benchEl.getBoundingClientRect().bottom
      main.style.setProperty('--coach-board-bottom', `${Math.max(0, Math.round(gap))}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(main)
    observer.observe(benchEl)
    return () => observer.disconnect()
  }, [])

  const guess = async (optionId: string) => {
    setGuessBusy(true)
    try {
      const result = await postPrediction(slug, optionId, lang, progress.attempt)
      setPrediction((p) => (p ? { ...p, myGuess: result.myGuess, guessedInAttempt: progress.attempt } : p))
    } catch (err) {
      if (err instanceof SignInRequiredError) onSignInLost()
      // Not saved: go on without the comparison line rather than block the lab.
      setPrediction((p) => (p ? { ...p, myGuess: null, guessedInAttempt: progress.attempt } : p))
    } finally {
      setGuessBusy(false)
    }
    guessedAttempt.current = progress.attempt
    phaseRef.current = 'playing'
    setPhase('playing')
    const pending = pendingAdd.current
    pendingAdd.current = null
    if (pending) perform(pending)
  }

  const restart = async () => {
    setRestartPending(true)
    try {
      await sync.settled()
      const { progress: fresh } = await restartLab(slug)
      finishShown.current = false
      setStars(null)
      shownOnLoad.current = true
      for (const c of placedWith(model, benchRef.current, 'container')) benchApiRef.current?.clearEffects(refKey(c))
      applyServer(fresh)
      setFeedback(null)
      setReactionText(null)
      setRestartFrom(null)
      setPhase('playing')
      onAgainHandled()
    } catch (err) {
      if (err instanceof SignInRequiredError) onSignInLost()
      else setOffline(true)
    } finally {
      setRestartPending(false)
    }
  }

  // --- What to show ---

  const ticked = tickedSteps(model, bench, session.steps.length)
  const problems = problemCount(model, bench)
  // With Pin on, Pin says it (rule `stuck_errors`); the old pulse comes back when the coach is off or hidden.
  const nudge = coach.mode !== 'on' && mistakes >= 3 && problems > 0

  const containers = placedWith(model, bench, 'container')
  const shown = containers.find((c) => refKey(c) === selected) ?? containers[0] ?? null
  const contents: ContentsView = shown
    ? {
        name: tx.inline(shown.item),
        lines: contentsOf(model, bench, shown).map((l) => ({
          key: l.item,
          text: `${tx.name(l.item)} · ${tx.amountOf(l.item, l.units)}`,
          wrong: l.wrong,
        })),
        reaction: leadReaction(model, bench, shown) ? reactionText : null,
      }
    : null

  const tiles: ShelfTile[] = model.items.map((item) => ({
    item,
    left: item.roles.includes('substance') ? 1 : onShelf(model, bench, item.slug).length,
    inUse: !item.roles.includes('substance') && allRefs(model).some((r) => r.item === item.slug && isPlaced(bench, r)),
  }))

  const tipFor = (key: string): ItemTip | null => {
    const ref = parseRef(key)
    const item = itemOf(model, ref.item)
    if (!item) return null
    const substance = item.roles.includes('substance')
    return {
      item,
      name: tx.refName(ref),
      measure: item.measure ? tx.name(item.measure) : null,
      contents:
        item.roles.includes('container') && isPlaced(bench, ref)
          ? contentsOf(model, bench, ref).map((l) => ({ text: `${tx.name(l.item)} · ${tx.amountOf(l.item, l.units)}`, wrong: l.wrong }))
          : null,
      place: substance ? t('labTip.always') : tx.placeOfRef(bench, ref),
    }
  }

  const shelfHover = (slugKey: string | null, tile: HTMLElement | null, immediate: boolean) => {
    window.clearTimeout(hoverTimer.current)
    if (!slugKey || !tile || menu || pressRef.current?.dragging) {
      if (!menu) setTooltip(null)
      return
    }
    const key = refKey(shelfRef(slugKey))
    const show = () => setTooltip({ key, at: fromElement(tile) })
    if (immediate) show()
    else hoverTimer.current = window.setTimeout(show, HOVER_DELAY_MS)
  }

  const mirrorEntries: MirrorEntry[] = [
    ...allRefs(model)
      .filter((r) => isPlaced(bench, r))
      .map((r) => {
        const lines = hasRole(model, r.item, 'container') ? contentsOf(model, bench, r) : []
        const reaction = lines.length ? leadReaction(model, bench, r) : null
        const state = [
          tx.placeOfRef(bench, r),
          lines.length ? t('labMirror.holds', { contents: lines.map((l) => `${tx.inline(l.item)} ${tx.amountOf(l.item, l.units)}${l.wrong ? ` (${t('labSteps.wrong')})` : ''}`).join(', ') }) : null,
          reaction ? tx.effect(reaction) : null,
        ]
          .filter(Boolean)
          .join('; ')
        return { key: refKey(r), label: t('labMirror.item', { name: tx.refName(r), state }), wrong: isWrong(model, bench, r) }
      }),
    ...(['table-left', 'table-centre', 'table-right', 'table-back-left', 'table-back-right'] as const)
      .filter((spot) => !occupantOf(bench, { spot }))
      .map((spot) => ({ key: spot, label: t('labMirror.spot', { spot: t(`labSpot.${spot}` as MessageKey) }), wrong: false })),
  ]

  const mirrorOpen = (key: string, button: HTMLElement) => {
    if (menu?.mode.kind === 'pick') {
      chooseMenu(key)
      return
    }
    if (isSpot(key)) return
    openMenu(parseRef(key), fromElement(button, false))
  }
  const mirrorFocus = (key: string | null, button: HTMLElement | null) => {
    setHighlight(key)
    if (!key || !button || menu || isSpot(key)) {
      if (!menu) setTooltip(null)
      return
    }
    const at = benchApi?.screenOf(key)
    setTooltip({ key, at: at ? fromBench(at) : fromElement(button, false) })
  }

  const menuView = (() => {
    if (!menu) return null
    const { ref } = menu
    const name = tx.refName(ref)
    if (menu.mode.kind === 'stepper') {
      const container = menu.mode.container
      const units = unitsIn(bench, container, ref.item)
      return {
        title: name,
        mode: {
          kind: 'stepper' as const,
          label: t('labStepper.label', { name, container: tx.inline(container.item) }),
          amount: tx.amountOf(ref.item, units),
        },
      }
    }
    if (menu.mode.kind === 'pick') {
      const action = menu.mode.action
      const targets = pickTargets(model, bench, ref, action).map(
        (x): LabMenuItem => ({
          id: x.key,
          label: isSpot(x.key) ? t(`labSpot.${x.key}` as MessageKey) : tx.refName(parseRef(x.key)),
        }),
      )
      return {
        title: name,
        mode: {
          kind: 'pick' as const,
          label: t(action === 'add' ? 'labMenu.pickContainer' : 'labMenu.pickPlace'),
          targets,
          empty: t(action === 'add' ? 'labMenu.noContainer' : 'labMenu.none'),
        },
      }
    }
    const item = itemOf(model, ref.item)
    const options = menuOptions(model, bench, ref, webgl === 'ready')
    const labelOf = (id: MenuAction) => {
      if (id === 'add') return `${t(`labAction.${addActionFor(item?.unit ?? null)}` as MessageKey)}: ${t('labAction.add')}`
      return t(`labAction.${id}` as MessageKey)
    }
    return {
      title: t('labMenu.label', { name }),
      mode: { kind: 'menu' as const, items: options.map((o) => ({ id: o.id, label: labelOf(o.id) })) },
    }
  })()

  const tooltipTip = tooltip ? tipFor(tooltip.key) : null
  const handItem = hand ? itemOf(model, hand) : null

  const steps = (
    <StepsPanel experiment={session.experiment} steps={session.steps} ticked={ticked} contents={contents} problems={problems} />
  )

  return (
    <div className={`mission lab ${ghost ? 'is-dragging' : ''}`.trim()}>
      <LabBar
        name={session.experiment.name}
        ticked={ticked.size}
        total={session.steps.length}
        seconds={phase === 'done' || phase === 'explain' ? progress.activeSeconds : seconds}
        estimatedMinutes={session.experiment.estimatedMinutes}
        nudgeSteps={nudge}
        onSteps={() => setStepsOpen(true)}
        onSafety={() => setSafetyOpen(true)}
        coachEnabled={coach.enabled}
        onToggleCoach={() => void coach.setEnabled(!coach.enabled)}
        whatIf={whatIf ? { label: whatIf.view.label, removed: whatIf.removed, onStop: whatIf.onExit } : null}
        onReset={
          !whatIf && (phase === 'playing' || phase === 'done')
            ? () => {
                closeMenu()
                setHand(null)
                setTooltip(null)
                setRestartFrom(phase)
                setPhase('restart')
              }
            : null
        }
      />
      <div className={`mission__main lab__main ${coach.mode === 'off' ? '' : 'has-coach'}`.trim()} ref={mainRef}>
        <div className="mission__work lab__work" ref={workRef}>
          <Shelf tiles={tiles} thumbs={thumbs} hand={hand} onPress={shelfPress} onOpen={openFromShelf} onHover={shelfHover} />
          <div
            className={`board lab-bench ${webgl === 'none' ? 'board--flat' : ''} ${ghost ? 'is-dropping' : ''} ${hand ? 'is-holding' : ''}`.trim()}
            ref={benchElRef}
            role="group"
            aria-label={t('labPractice.benchLabel')}
            onPointerDown={benchPointerDown}
            onPointerMove={benchPointerMove}
            onDoubleClick={(e) => {
              const key = benchApi?.pick(e.clientX, e.clientY)
              if (key && !isSpot(key) && hasRole(model, parseRef(key).item, 'container')) {
                closeMenu()
                benchApi?.lookAt(key)
              }
            }}
            onPointerLeave={() => {
              window.clearTimeout(hoverTimer.current)
              setPointer(null)
              if (!menu) setTooltip(null)
            }}
          >
            {webgl === 'loading' && <p className="board__status">{t('sim.loading3d')}</p>}
            {webgl === 'none' && <p className="board__status board__status--flat">{t('labPractice.noWebgl')}</p>}
            {webgl === 'ready' && (
              <div className="board__views lab-bench__views" role="group" aria-label={t('labPractice.viewsLabel')}>
                {(['front', 'top', 'reset'] as CameraView[]).map((v) => (
                  <button key={v} type="button" className="btn btn--ghost" onClick={() => benchApi?.setView(v)}>
                    {t(v === 'front' ? 'labPractice.viewFront' : v === 'top' ? 'labPractice.viewTop' : 'labPractice.viewReset')}
                  </button>
                ))}
              </div>
            )}
            <BenchMirror
              entries={mirrorEntries}
              visible={webgl === 'none'}
              picking={menu?.mode.kind === 'pick'}
              onOpen={mirrorOpen}
              onFocusKey={mirrorFocus}
            />
          </div>
          <FeedbackBox
            feedback={offline ? { tone: 'warn', text: t('labPractice.offline') } : coach.mode === 'off' ? feedback : null}
            hint={hand ? t('labPractice.inHandHint') : webgl === 'none' && reactionText ? reactionText : t('labPractice.hint')}
          />

          <ItemTooltip tip={menu ? null : tooltipTip} at={tooltip?.at ?? null} />
          {menu && menuView && (
            <LabActionMenu
              title={menuView.title}
              tip={menuView.mode.kind === 'menu' && tipFor(refKey(menu.ref)) ? <ItemTipBody tip={tipFor(refKey(menu.ref)) as ItemTip} /> : undefined}
              at={menu.at}
              up={menu.up}
              mode={menuView.mode}
              onChoose={chooseMenu}
              onTargetFocus={(key) => setHighlight(key)}
              onMore={() => {
                if (menu.mode.kind === 'stepper') {
                  if (perform({ kind: 'add', substance: menu.ref.item, container: menu.mode.container }) !== 'applied') return
                  if (phaseRef.current !== 'playing') closeMenu()
                }
              }}
              onClose={() => {
                closeMenu()
                lastTile.current?.focus()
              }}
            />
          )}
          {hand && handItem && pointer && !menu && (
            <span className="lab-hand" style={{ left: pointer.x, top: pointer.y }} aria-hidden="true">
              {handItem.measure ? t('labPractice.inHand', { name: handItem.name, measure: tx.inline(handItem.measure) }) : handItem.name}
            </span>
          )}
          {hand && <p className="visually-hidden" role="status">{handItem?.name}</p>}
          {ghost && (
            <span className="shelf__ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
              {thumbs[ghost.slug] ? <img src={thumbs[ghost.slug]} alt="" /> : tx.name(ghost.slug)}
            </span>
          )}
          {pouring && (
            <span className="pour-ring" style={{ left: pouring.x, top: pouring.y }} aria-hidden="true">
              <span className="pour-ring__amount">{t('labPractice.pouring', { amount: tx.amountOf(pouring.slug, pouring.units) })}</span>
            </span>
          )}
          {phase === 'intro' && <LabIntro session={session} onStart={() => setPhase('playing')} />}
          {phase === 'guess' && prediction && <GuessCard prediction={prediction} busy={guessBusy} onGuess={(id) => void guess(id)} />}
          {phase === 'restart' && (
            <RestartScreen
              pending={restartPending}
              body={t('labRestart.body')}
              onRestart={() => void restart()}
              onCancel={() => {
                if (restartFrom) {
                  setPhase(restartFrom)
                  setRestartFrom(null)
                } else navigate('/practice')
              }}
            />
          )}
        </div>
        <aside className={`steps-panel-column ${nudge ? 'is-nudging' : ''}`.trim()} aria-label={t('labSteps.title')}>
          {nudge && <p className="steps-panel__nudge">{t('labPractice.stuck')}</p>}
          {steps}
        </aside>
        <CoachCorner
          coach={coach}
          screenOf={screenOfKey}
          dimmed={!!menu || !!tooltip}
          asleep={phase !== 'playing' || stepsOpen || safetyOpen}
          onHelp={askHelp}
        />
        {phase === 'explain' && (
          <div className="lab__what">
            {whatIf ? (
              <WhatIfResultCard
                whatIf={whatIf.view}
                guessOptionId={whatIf.guess}
                result={whatIfResult.result}
                failed={whatIfResult.failed}
                onBack={whatIf.onExit}
              />
            ) : (
              <WhatHappenedCard
                phenomenon={session.experiment.phenomenon}
                guess={
                  prediction?.myGuess && prediction.guessedInAttempt === progress.attempt
                    ? {
                        text: prediction.options.find((o) => o.id === prediction.myGuess?.optionId)?.text ?? '',
                        correct: prediction.myGuess.correct,
                      }
                    : null
                }
                onNext={() => setPhase('done')}
              />
            )}
          </div>
        )}
      </div>

      <LabDialog title={t('labPractice.steps')} open={stepsOpen} onClose={() => setStepsOpen(false)}>
        {steps}
      </LabDialog>
      <LabDialog title={t('experiment.safety')} open={safetyOpen} onClose={() => setSafetyOpen(false)}>
        <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
      </LabDialog>
      {phase === 'done' && (
        <LabCompletionDialog
          session={session}
          seconds={progress.activeSeconds}
          mistakes={progress.mistakes}
          bestSeconds={progress.bestSeconds}
          attempt={progress.attempt}
          stars={stars}
          onAgain={() => {
            setRestartFrom('done')
            setPhase('restart')
          }}
          onWhatIf={(view, guessOptionId) => onWhatIf?.(view, guessOptionId)}
        />
      )}
      {toast && (
        <p className="toast" role="status">
          {toast}
        </p>
      )}
    </div>
  )
}
