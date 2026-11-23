import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { SignInRequiredError } from '../../api/practice'
import {
  BoardConflictError,
  fetchSession,
  restartAttempt,
  saveBoard,
  sendTick,
} from '../../api/simulation'
import { type Fact, type PracticeSession, type SessionProgress } from '../../api/types'
import { onBeforeSignOut } from '../../auth/beforeSignOut'
import { useAuth } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { predictError } from '../coach/coach'
import { CoachCorner } from '../coach/CoachCorner'
import { useCoach } from '../coach/useCoach'
import { KIT_BASE, KIT_SCENERY, anchorsOf, hasDeviceModel, hasKitModels, type Angle } from '../../three/kitSlugs'
import type { BoardState, DropResult, SimulationBoard } from '../../three/SimulationBoard'
import { ActionMenu, type TargetItem } from './ActionMenu'
import { BoardMirror, type MirrorPart } from './BoardMirror'
import { BoardViews } from './BoardViews'
import { CompletionDialog } from './CompletionDialog'
import { DeviceInspector } from './DeviceInspector'
import { DeviceTooltip, type TooltipContent } from './DeviceTooltip'
import { FeedbackBox, type FeedbackView } from './FeedbackBox'
import { IntroCard } from './IntroCard'
import { MissionBar } from './MissionBar'
import { OutputPanel, PhotoDialog } from './OutputPanel'
import { PartsTray } from './PartsTray'
import { RestartScreen } from './RestartScreen'
import { simText } from './simText'
import {
  allParts,
  anchorKey,
  anchorStateLine,
  applyIntent,
  boardParts,
  factKey,
  initialBoard,
  intentFor,
  isDone,
  isError,
  isJoin,
  isOnBoard,
  isPlace,
  isScenery,
  joinActionFor,
  joinTargets,
  nextInTray,
  occupantOf,
  partKey,
  partOptions,
  placeActionFor,
  placeTargets,
  progressCount,
  pullOffIntent,
  stateLines,
  trayTiles,
  type AnchorRef,
  type Intent,
  type JoinAction,
  type MenuOption,
  type PartRef,
  type PlaceAction,
  type SimModel,
  type TargetOption,
} from './simulation'
import { useActiveTimer } from './useActiveTimer'

type Phase = 'intro' | 'restart' | 'playing' | 'finishing' | 'done'
type Point = { x: number; y: number }

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const THUMB = { width: 96, height: 72 }
const HOVER_DELAY_MS = 300
const TOAST_MS = 4000

function parseKey(key: string): { part: PartRef; anchor: string | null } {
  const [partText, anchor] = key.split('@') as [string, string | undefined]
  const [device, instance] = partText.split('#') as [string, string]
  return { part: { device, instance: Number(instance) || 1 }, anchor: anchor ?? null }
}

const endAnchorKey = (end: Fact['subject']) => `${end.device}#${end.instance}@${end.anchor ?? ''}`

function boardStateOf(model: SimModel, board: Fact[], loose: readonly string[] = []): BoardState {
  const parts = [
    ...board
      .filter((f) => isPlace(f) && f.target)
      .map((f) => ({
        key: partKey(f.subject),
        device: f.subject.device,
        parent: f.target ? { key: partKey(f.target), anchor: f.target.anchor ?? '' } : null,
        wrong: isError(model, f),
      })),
    ...loose
      .map((key) => parseKey(key).part)
      .filter((p) => !isOnBoard(model, board, p))
      .map((p) => ({ key: partKey(p), device: p.device, parent: null, wrong: false })),
  ]
  const links = board.filter(isJoin).map((f) => ({
    key: factKey(f),
    kind: (f.action === 'connect_wire' ? 'wire' : f.action === 'plug_in' ? 'plug' : 'cable') as 'wire' | 'plug' | 'cable',
    from: endAnchorKey(f.subject),
    to: endAnchorKey(f.target as Fact['subject']),
    wrong: isError(model, f),
  }))
  const fastened = board.filter((f) => !f.target)
  const linkable: string[] = []
  const holdable: string[] = []
  for (const p of boardParts(model, board)) {
    for (const info of model.anchorsOf(p.device)) {
      const ref = { ...p, anchor: info.id }
      if ((info.kind === 'port' || info.kind === 'pin' || info.kind === 'plug') && !occupantOf(board, ref)) linkable.push(anchorKey(ref))
      if (info.kind === 'screw') holdable.push(anchorKey(ref))
    }
  }
  return {
    parts,
    links,
    wrongAnchors: fastened.filter((f) => isError(model, f)).map((f) => endAnchorKey(f.subject)),
    onAnchors: fastened.map((f) => endAnchorKey(f.subject)),
    linkable,
    holdable,
  }
}

const SOUND_KEY = 'our-summer:sound'
function readSound() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

const guideKey = (slug: string, attempt: number) => `our-summer:guide-opened:${slug}:${attempt}`
function readGuideOpened(slug: string, attempt: number) {
  try {
    return sessionStorage.getItem(guideKey(slug, attempt)) === '1'
  } catch {
    return false
  }
}

type MissionProps = {
  session: PracticeSession
  again: boolean
  onAgainHandled: () => void
}

export function Mission({ session, again, onAgainHandled }: MissionProps) {
  const { t, lang } = useI18n()
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const { slug, kit } = session.caseStudy
  const kitSlug = kit?.slug ?? null

  const model: SimModel = useMemo(
    () => ({
      devices: session.devices,
      base: (kitSlug && KIT_BASE[kitSlug]) || null,
      scenery: (kitSlug && KIT_SCENERY[kitSlug]) || [],
      anchorsOf: (part) => anchorsOf(kitSlug, part),
      start: session.start,
      goal: session.goal,
    }),
    [session, kitSlug],
  )
  const tx = useMemo(() => simText(t, model), [t, model])

  const initialProgress = session.progress
  const [progress, setProgress] = useState<SessionProgress>(initialProgress)
  const [board, setBoardState] = useState<Fact[]>(() => initialBoard(model, initialProgress.board))
  const [mistakes, setMistakes] = useState(initialProgress.mistakes)
  const [phase, setPhase] = useState<Phase>(() =>
    again
      ? 'restart'
      : initialProgress.attemptFinishedAt
        ? 'done'
        : initialProgress.board === null && initialProgress.activeSeconds === 0
          ? 'intro'
          : 'playing',
  )
  const [feedback, setFeedback] = useState<FeedbackView>(null)
  const [toast, setToast] = useState<string | null>(() =>
    !again && !initialProgress.attemptFinishedAt && (initialProgress.board !== null || initialProgress.activeSeconds > 0)
      ? t('sim.welcomeBack')
      : null,
  )
  const [offline, setOffline] = useState(false)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [guideOpened, setGuideOpened] = useState(() => readGuideOpened(slug, initialProgress.attempt))
  const [restartPending, setRestartPending] = useState(false)
  const [celebrating, setCelebrating] = useState(false)

  const [menu, setMenu] = useState<{
    part: PartRef
    at: Point
    up: boolean
    pick: { option: MenuOption; targets: TargetOption[] } | null
  } | null>(null)
  const [tooltip, setTooltip] = useState<{ key: string; at: Point | null } | null>(null)
  const [hold, setHold] = useState<{ at: Point; progress: number } | null>(null)
  const [linking, setLinking] = useState<string | null>(null)
  const [pulling, setPulling] = useState(false)
  const [aligning, setAligning] = useState(false)
  const [held, setHeld] = useState<{ key: string; at: Point } | null>(null)
  const [loose, setLooseState] = useState<string[]>([])
  const looseRef = useRef<string[]>([])
  const setLoose = useCallback((next: string[]) => {
    looseRef.current = next
    setLooseState(next)
  }, [])
  const [soundOn, setSoundOn] = useState(readSound)
  const [ghost, setGhost] = useState<{ device: string; x: number; y: number } | null>(null)
  const [closeUp, setCloseUp] = useState<{ key: string; angle: Angle | null; spinning: boolean } | null>(null)
  const [inspect, setInspect] = useState<{ device: string; tile: HTMLElement | null } | null>(null)
  const closeUpRef = useRef(closeUp)
  const inspectRef = useRef(inspect)
  const linkingRef = useRef(linking)
  useEffect(() => {
    closeUpRef.current = closeUp
    inspectRef.current = inspect
    linkingRef.current = linking
  }, [closeUp, inspect, linking])
  const lastTileRef = useRef<HTMLElement | null>(null)

  const [boardApi, setBoardApi] = useState<SimulationBoard | null>(null)
  const [webgl, setWebgl] = useState<'loading' | 'ready' | 'none'>(() =>
    hasKitModels(kitSlug) ? 'loading' : 'none',
  )
  const [thumbs, setThumbs] = useState<Record<string, string>>({})

  const boardRef = useRef(board)
  const versionRef = useRef(initialProgress.boardVersion)
  const pendingSecondsRef = useRef(0)
  const pendingMistakesRef = useRef(0)
  const dirtyRef = useRef(false)
  const savingRef = useRef(0)
  const chainRef = useRef<Promise<void>>(Promise.resolve())
  const workRef = useRef<HTMLDivElement>(null)
  const boardElRef = useRef<HTMLDivElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)
  const draggingRef = useRef<PartRef | null>(null)
  const lastPartRef = useRef<string | null>(null)
  const mainRef = useRef<HTMLDivElement>(null)

  const setBoard = useCallback((next: Fact[]) => {
    boardRef.current = next
    setBoardState(next)
  }, [])

  const onSignInLost = useCallback(() => {
    void refresh()
  }, [refresh])

  const reloadRef = useRef<() => void>(() => {})

  const sendTime = useCallback(
    async (seconds: number) => {
      try {
        const result = await sendTick(slug, seconds)
        setOffline(false)
        if (result.boardVersion !== versionRef.current && savingRef.current === 0 && !dirtyRef.current) reloadRef.current()
      } catch (err) {
        if (err instanceof SignInRequiredError) onSignInLost()
        else setOffline(true)
        throw err
      }
    },
    [slug, onSignInLost],
  )
  const running = phase === 'playing'
  const { timer, seconds, refresh: refreshTime } = useActiveTimer(running, sendTime)

  const getBoard = useCallback(() => boardRef.current, [])
  const coach = useCoach({
    slug,
    lang,
    attempt: progress.attempt,
    model,
    tx,
    initialEnabled: session.coachEnabled,
    playing: running,
    getBoard,
  })

  const openedWith = initialProgress.activeSeconds
  useLayoutEffect(() => {
    timer.reset(openedWith)
    refreshTime()
  }, [timer, openedWith, refreshTime])

  const applyServer = useCallback(
    (p: SessionProgress) => {
      const next = initialBoard(model, p.board)
      setBoard(next)
      setLoose([])
      versionRef.current = p.boardVersion
      pendingMistakesRef.current = 0
      pendingSecondsRef.current = 0
      dirtyRef.current = false
      setProgress(p)
      setMistakes(p.mistakes)
      timer.reset(p.activeSeconds)
      refreshTime()
      if (p.attemptFinishedAt) setPhase('done')
    },
    [model, setBoard, setLoose, timer, refreshTime],
  )

  useEffect(() => {
    reloadRef.current = () => {
      fetchSession(slug, lang)
        .then((s) => {
          if (s.progress.boardVersion === versionRef.current) return
          applyServer(s.progress)
          setToast(t('sim.reloaded'))
        })
        .catch((err: unknown) => {
          if (err instanceof SignInRequiredError) onSignInLost()
        })
    }
  }, [slug, lang, applyServer, t, onSignInLost])

  const finishShown = useRef(false)
  const doSave = useCallback(async () => {
    if (!dirtyRef.current) return
    dirtyRef.current = false
    const secondsToSend = Math.min(pendingSecondsRef.current, 3600)
    const mistakesToSend = Math.min(pendingMistakesRef.current, 100)
    pendingSecondsRef.current -= secondsToSend
    pendingMistakesRef.current -= mistakesToSend
    savingRef.current++
    try {
      const result = await saveBoard(slug, {
        boardVersion: versionRef.current,
        board: boardRef.current,
        seconds: secondsToSend,
        mistakes: mistakesToSend,
      })
      versionRef.current = result.progress.boardVersion
      setProgress(result.progress)
      setMistakes(result.progress.mistakes + pendingMistakesRef.current)
      timer.sync(result.progress.activeSeconds)
      refreshTime()
      setOffline(false)
      if (result.done && !finishShown.current) {
        finishShown.current = true
        window.setTimeout(() => setPhase('done'), reducedMotion() ? 0 : 1800)
      } else if (!result.done) {
        setPhase((p) => (p === 'finishing' ? 'playing' : p))
      }
    } catch (err) {
      if (err instanceof BoardConflictError) {
        applyServer(err.progress)
        setToast(t('sim.reloaded'))
        setPhase(err.progress.attemptFinishedAt ? 'done' : 'playing')
        return
      }
      pendingSecondsRef.current += secondsToSend
      pendingMistakesRef.current += mistakesToSend
      dirtyRef.current = true
      if (err instanceof SignInRequiredError) onSignInLost()
      else setOffline(true)
    } finally {
      savingRef.current--
    }
  }, [slug, timer, refreshTime, applyServer, t, onSignInLost])

  const queueSave = useCallback(() => {
    chainRef.current = chainRef.current.then(doSave)
    return chainRef.current
  }, [doSave])

  useEffect(() => {
    if (!offline) return
    const retry = () => {
      if (dirtyRef.current) void queueSave()
    }
    const every = window.setInterval(retry, 5000)
    window.addEventListener('online', retry)
    return () => {
      window.clearInterval(every)
      window.removeEventListener('online', retry)
    }
  }, [offline, queueSave])

  useEffect(
    () =>
      onBeforeSignOut(async () => {
        await timer.flush()
        await queueSave()
      }),
    [timer, queueSave],
  )

  const boardApiRef = useRef<SimulationBoard | null>(null)
  useEffect(() => {
    boardApiRef.current = boardApi
  }, [boardApi])

  const perform = useCallback(
    (intent: Intent | null): DropResult => {
      if (!intent || phase !== 'playing') return 'ignored'
      const outcome = applyIntent(model, boardRef.current, intent)
      if (outcome.kind === 'ignored') return 'ignored'
      lastPartRef.current =
        'part' in intent ? intent.part.device : 'from' in intent ? intent.from.device : intent.anchor.device
      if (outcome.kind === 'warning' || outcome.kind === 'refused') {
        const notice = { tone: 'warn' as const, text: tx.feedback(outcome.feedback) }
        setFeedback(notice)
        boardApiRef.current?.flash(outcome.flash)
        if (outcome.kind === 'refused') {
          pendingMistakesRef.current++
          setMistakes((m) => m + 1)
          pendingSecondsRef.current += timer.take()
          dirtyRef.current = true
          void queueSave()
        }
        coach.outcome(boardRef.current, intent, outcome, notice)
        return outcome.kind
      }
      setBoard(outcome.board)
      setFeedback(null)
      pendingSecondsRef.current += timer.take()
      dirtyRef.current = true
      if (isDone(model, outcome.board)) {
        setPhase('finishing')
        setCelebrating(!reducedMotion())
        boardApiRef.current?.celebrate(boardStateOf(model, outcome.board).parts.map((p) => p.key))
      } else {
        coach.outcome(outcome.board, intent, outcome, null)
      }
      void queueSave()
      return 'applied'
    },
    [phase, model, tx, setBoard, timer, queueSave, coach],
  )

  const fromBoard = useCallback((p: Point): Point => {
    const work = workRef.current?.getBoundingClientRect()
    const el = boardElRef.current?.getBoundingClientRect()
    if (!work || !el) return p
    return { x: p.x + el.left - work.left, y: p.y + el.top - work.top }
  }, [])
  const fromElement = useCallback((el: HTMLElement, above = true): Point => {
    const work = workRef.current?.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    if (!work) return { x: 0, y: 0 }
    return { x: rect.left - work.left + rect.width / 2, y: (above ? rect.top : rect.bottom) - work.top }
  }, [])
  const clampX = (p: Point): Point => {
    const width = workRef.current?.clientWidth ?? 0
    return { x: Math.min(Math.max(p.x, 140), Math.max(140, width - 140)), y: p.y }
  }

  const closeMenu = useCallback(() => {
    setMenu(null)
    boardApiRef.current?.setCandidates([])
    boardApiRef.current?.highlight(null)
    coach.aim(null, null)
  }, [coach])

  const openMenu = useCallback(
    (part: PartRef, at: Point, up = false) => {
      if (phase !== 'playing') return
      setTooltip(null)
      setMenu({ part, at: clampX(at), up, pick: null })
      lastPartRef.current = part.device
      coach.activity()
    },
    [phase, coach],
  )

  const menuRef = useRef(menu)
  useEffect(() => {
    menuRef.current = menu
  }, [menu])

  const options = menu ? partOptions(model, board, menu.part) : []
  const optionLabel = (part: PartRef, o: MenuOption) =>
    o.anchor ? t('menu.withAnchor', { action: tx.actionLabel(o.action), anchor: tx.anchorLabel(part.device, o.anchor) }) : tx.actionLabel(o.action)

  const chooseOption = (id: string) => {
    if (!menu) return
    const option = options.find((o) => o.id === id)
    if (!option) return
    if (!option.pick) {
      perform(intentFor(menu.part, option))
      closeMenu()
      return
    }
    const targets =
      option.pick === 'place'
        ? placeTargets(model, board, menu.part, option.action as PlaceAction)
        : joinTargets(model, board, { ...menu.part, anchor: option.anchor ?? '' }, option.action as JoinAction)
    setMenu({ ...menu, pick: { option, targets } })
    boardApiRef.current?.setCandidates(targets.map((target) => ({ key: anchorKey(target.ref), free: target.free })))
  }

  const pickTarget = useCallback(
    (key: string) => {
      const current = menuRef.current
      if (!current?.pick) return
      const { part, anchor } = parseKey(key)
      if (!anchor) return
      perform(intentFor(current.part, current.pick.option, { ...part, anchor }))
      closeMenu()
    },
    [perform, closeMenu],
  )

  const partLabel = useCallback(
    (p: PartRef) => {
      const device = model.devices.find((d) => d.slug === p.device)
      const name = tx.deviceName(p.device)
      return device && device.quantity > 1 ? `${name} ${p.instance}` : name
    },
    [model, tx],
  )

  const handlers = useRef({
    partClick: (_key: string, _at: Point) => {},
    anchorClick: (_key: string, _at: Point) => {},
    drop: (_part: string, _anchor: string): DropResult => 'ignored',
    putDown: (_part: string, _overTray: boolean): DropResult => 'ignored',
    link: (_from: string, _to: string) => {},
    hold: (_key: string) => {},
    hover: (_key: string | null, _at: Point | null) => {},
    aim: (_held: string | null, _target: string | null) => {},
    gesture: (_on: boolean) => {},
    focus: (_key: string | null) => {},
  })
  useLayoutEffect(() => {
    handlers.current = {
    partClick: (key, at) => openMenu(parseKey(key).part, fromBoard(at)),
    anchorClick: (key, at) => {
      if (menuRef.current?.pick) {
        pickTarget(key)
        return
      }
      openMenu(parseKey(key).part, fromBoard(at))
    },
    drop: (part, target) => {
      const { part: ref } = parseKey(part)
      const { part: on, anchor } = parseKey(target)
      const kind = model.anchorsOf(on.device).find((a) => a.id === anchor)?.kind
      const action = kind ? placeActionFor(kind) : null
      if (!action || !anchor) return 'ignored'
      const result = perform({ action, part: ref, target: { ...on, anchor } })
      if (result === 'applied') setLoose(looseRef.current.filter((k) => k !== part))
      return result
    },
    putDown: (part, overTray) => {
      const ref = parseKey(part).part
      if (!isOnBoard(model, boardRef.current, ref)) {
        if (overTray) setLoose(looseRef.current.filter((k) => k !== part))
        return 'applied'
      }
      const result = perform(pullOffIntent(boardRef.current, ref))
      if (result === 'applied' && !overTray) setLoose([...looseRef.current.filter((k) => k !== part), part])
      return result
    },
    link: (from, to) => {
      const a = parseKey(from)
      const b = parseKey(to)
      const kind = model.anchorsOf(a.part.device).find((x) => x.id === a.anchor)?.kind
      const action = joinActionFor(kind)
      if (action && a.anchor && b.anchor) perform({ action, from: { ...a.part, anchor: a.anchor }, to: { ...b.part, anchor: b.anchor } })
    },
    hold: (key) => {
      const { part, anchor } = parseKey(key)
      if (!anchor) return
      const ref: AnchorRef = { ...part, anchor }
      const tightened = boardRef.current.some(
        (f) => f.action === 'tighten' && f.subject.device === ref.device && f.subject.instance === ref.instance && f.subject.anchor === anchor,
      )
      perform({ action: tightened ? 'loosen' : 'tighten', anchor: ref })
    },
    hover: (key, at) => {
      window.clearTimeout(hoverTimer.current)
      if (!key || !at || menuRef.current) {
        setTooltip(null)
        return
      }
      hoverTimer.current = window.setTimeout(() => setTooltip({ key, at: fromBoard(at) }), HOVER_DELAY_MS)
    },
    gesture: (on) => coach.setGesture(on),
    focus: (key) => {
      setCloseUp(key ? { key, angle: null, spinning: false } : null)
      if (key && menuRef.current) closeMenu()
    },
    aim: (held, target) => {
      if (!held) {
        coach.aim(null, null)
        return
      }
      let intent: Intent | null = null
      if (target) {
        const to = parseKey(target)
        const from = parseKey(held)
        if (to.anchor && !from.anchor) {
          const kind = model.anchorsOf(to.part.device).find((a) => a.id === to.anchor)?.kind
          const action = kind ? placeActionFor(kind) : null
          if (action) intent = { action, part: from.part, target: { ...to.part, anchor: to.anchor } }
        } else if (to.anchor && from.anchor) {
          const kind = model.anchorsOf(from.part.device).find((a) => a.id === from.anchor)?.kind
          const action = joinActionFor(kind)
          if (action) intent = { action, from: { ...from.part, anchor: from.anchor }, to: { ...to.part, anchor: to.anchor } }
        }
      }
      lastPartRef.current = parseKey(held).part.device
      coach.aim(held, predictError(model, boardRef.current, intent))
    },
    }
  })

  useEffect(() => {
    const el = boardElRef.current
    if (!el || !kitSlug || !hasKitModels(kitSlug)) return
    let disposed = false
    let created: SimulationBoard | null = null
    void (async () => {
      try {
        const { createSimulationBoard } = await import('../../three')
        if (disposed) return
        const board = await createSimulationBoard(el, kitSlug, {
          baseKey: model.base ? `${model.base}#1` : null,
          sceneryKeys: model.scenery.map((s) => `${s}#1`),
          reducedMotion: reducedMotion(),
          callbacks: {
            onPartClick: (k, at) => handlers.current.partClick(k, at),
            onAnchorClick: (k, at) => handlers.current.anchorClick(k, at),
            onPartDrop: (p, a) => handlers.current.drop(p, a),
            onPutDown: (p, overTray) => handlers.current.putDown(p, overTray),
            onHeld: (k, at) => setHeld(k && at ? { key: k, at: fromBoard(at) } : null),
            onAlign: setAligning,
            onLink: (a, b) => handlers.current.link(a, b),
            onHold: (k) => handlers.current.hold(k),
            onHoldProgress: (key, p, at) => {
              setHold(key && at ? { at: fromBoard(at), progress: p } : null)
              handlers.current.gesture(!!key)
            },
            onAim: (held, target) => handlers.current.aim(held, target),
            onHover: (k, at) => handlers.current.hover(k, at),
            onLinking: setLinking,
            onFocus: (k) => handlers.current.focus(k),
            onPulling: (k) => setPulling(!!k),
            onAngle: (angle) => setCloseUp((c) => (c ? { ...c, angle } : c)),
            onSpin: (spinning) => setCloseUp((c) => (c ? { ...c, spinning } : c)),
            targetsForPart: (key) => {
              const part = parseKey(key).part
              return (['insert', 'attach', 'mount', 'connect'] as PlaceAction[]).flatMap((action) =>
                placeTargets(model, boardRef.current, part, action).map((x) => ({ key: anchorKey(x.ref), free: x.free })),
              )
            },
            targetsForLink: (key) => {
              const { part, anchor } = parseKey(key)
              const kind = model.anchorsOf(part.device).find((a) => a.id === anchor)?.kind
              const action = joinActionFor(kind)
              if (!action || !anchor) return []
              return joinTargets(model, boardRef.current, { ...part, anchor }, action).map((x) => ({
                key: anchorKey(x.ref),
                free: x.free,
              }))
            },
          },
        })
        if (disposed) {
          board.dispose()
          return
        }
        created = board
        created.setSound(readSound())
        created.setState(boardStateOf(model, boardRef.current, looseRef.current))
        setBoardApi(created)
        setWebgl('ready')
        const shots: Record<string, string> = {}
        for (const device of model.devices) {
          const url = created.snapshot(device.slug, THUMB.width, THUMB.height)
          if (url) shots[device.slug] = url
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
      setBoardApi(null)
      setCloseUp(null)
    }
  }, [kitSlug, model, fromBoard])

  useEffect(() => {
    boardApi?.setState(boardStateOf(model, board, loose))
  }, [boardApi, model, board, loose])

  useEffect(() => {
    boardApi?.setSound(soundOn)
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off')
    } catch {
      // Private windows may refuse storage; the choice then lasts for this page only.
    }
  }, [boardApi, soundOn])

  const trayDragStart = (device: string) => {
    if (!boardApiRef.current || phase !== 'playing') return false
    const part = nextInTray(model, boardRef.current, device, looseRef.current)
    if (!part) return false
    draggingRef.current = part
    closeMenu()
    coach.activity()
    return true
  }
  const trayDragMove = (x: number, y: number) => {
    const part = draggingRef.current
    if (!part) return
    boardApiRef.current?.dragHover(partKey(part), x, y)
    const work = workRef.current?.getBoundingClientRect()
    if (work) setGhost({ device: part.device, x: x - work.left, y: y - work.top })
  }
  const trayDragEnd = (x: number, y: number) => {
    const part = draggingRef.current
    draggingRef.current = null
    setGhost(null)
    if (!part) return
    const target = boardApiRef.current?.dragEnd(x, y)
    if (target) {
      handlers.current.drop(partKey(part), target)
      return
    }
    const el = boardElRef.current?.getBoundingClientRect()
    const onBoard = el && x >= el.left && x <= el.right && y >= el.top && y <= el.bottom
    if (onBoard && boardApiRef.current?.dropLoose(partKey(part), x, y)) {
      setLoose([...looseRef.current.filter((k) => k !== partKey(part)), partKey(part)])
    }
  }

  const openFromTray = (device: string, tile: HTMLElement) => {
    const part = nextInTray(model, board, device, loose) ?? allParts(model).find((p) => p.device === device)
    if (!part) return
    lastTileRef.current = tile
    openMenu(part, fromElement(tile), true)
    setTooltip({ key: partKey(part), at: null })
  }

  const lookCloser = (part: PartRef) => {
    const tile = menuRef.current?.up ? lastTileRef.current : null
    closeMenu()
    setTooltip(null)
    if (boardApiRef.current?.focusOn(partKey(part))) return
    if (kitSlug && hasDeviceModel(kitSlug, part.device)) setInspect({ device: part.device, tile })
  }
  const closeInspector = () => {
    const tile = inspect?.tile
    setInspect(null)
    tile?.focus()
  }

  const trayHover = (device: string | null, tile: HTMLElement | null, immediate: boolean) => {
    window.clearTimeout(hoverTimer.current)
    if (!device || !tile || menu) {
      if (!menu) setTooltip(null)
      return
    }
    const part = nextInTray(model, board, device, loose) ?? allParts(model).find((p) => p.device === device)
    if (!part) return
    const show = () => setTooltip({ key: partKey(part), at: fromElement(tile) })
    if (immediate) show()
    else hoverTimer.current = window.setTimeout(show, HOVER_DELAY_MS)
  }

  const mirrorParts: MirrorPart[] = allParts(model).map((p) => {
    const lines = stateLines(model, board, p)
    const onBoard = isOnBoard(model, board, p)
    return {
      key: partKey(p),
      label: t('mirror.part', { name: partLabel(p), state: lines.map((l) => tx.line(l, p.device)).join('; ') }),
      wrong: lines.some((l) => l.wrong),
      anchors: onBoard
        ? model.anchorsOf(p.device).map((info) => {
            const ref = { ...p, anchor: info.id }
            const line = anchorStateLine(model, board, ref)
            return {
              key: anchorKey(ref),
              label: t('mirror.anchor', {
                part: partLabel(p),
                anchor: tx.anchorLabel(p.device, info.id),
                state: line ? tx.line(line, p.device) : t('sim.anchor.free'),
              }),
              wrong: !!line?.wrong,
            }
          })
        : [],
    }
  })

  const mirrorOpen = (key: string, button: HTMLElement) => {
    if (menu?.pick) {
      pickTarget(key)
      return
    }
    openMenu(parseKey(key).part, fromElement(button, false))
  }
  const mirrorFocus = (key: string | null, button: HTMLElement | null) => {
    boardApi?.highlight(key)
    if (!key || !button || menu) {
      if (!menu) setTooltip(null)
      return
    }
    const at = boardApi?.screenOf(key)
    setTooltip({ key, at: at ? fromBoard(at) : fromElement(button, false) })
  }

  const tooltipContent: TooltipContent | null = (() => {
    if (!tooltip) return null
    const { part, anchor } = parseKey(tooltip.key)
    if (isScenery(model, part.device)) return null
    if (anchor) {
      const line = anchorStateLine(model, board, { ...part, anchor })
      return {
        type: 'anchor',
        label: tx.anchorLabel(part.device, anchor),
        line: line ? { text: tx.line(line, part.device), wrong: line.wrong } : { text: t('sim.anchor.free'), wrong: false },
      }
    }
    const device = model.devices.find((d) => d.slug === part.device)
    if (!device) return null
    return {
      type: 'device',
      device: { ...device, name: partLabel(part) },
      lines: stateLines(model, board, part).map((l) => ({ text: tx.line(l, part.device), wrong: l.wrong })),
    }
  })()

  const closeUpName = (key: string) => {
    const part = parseKey(key).part
    return isScenery(model, part.device) ? tx.deviceName(part.device) : partLabel(part)
  }

  const askHelp = () => coach.ask(menu?.part.device ?? lastPartRef.current)
  const askHelpRef = useRef(askHelp)
  useLayoutEffect(() => {
    askHelpRef.current = askHelp
  })

  const screenOfKey = useCallback(
    (key: string): Point | null => {
      const at = boardApi?.screenOf(key)
      const el = boardElRef.current?.getBoundingClientRect()
      return at && el ? { x: at.x + el.left, y: at.y + el.top } : null
    },
    [boardApi],
  )

  const focusKey = coach.message?.focusKey ?? null
  useEffect(() => {
    if (!focusKey || !boardApi || menuRef.current) return
    boardApi.highlight(focusKey)
    const id = window.setTimeout(() => {
      if (!menuRef.current) boardApi.highlight(null)
    }, 3000)
    return () => window.clearTimeout(id)
  }, [focusKey, boardApi])

  useLayoutEffect(() => {
    const main = mainRef.current
    const boardEl = boardElRef.current
    if (!main || !boardEl) return
    const place = () => {
      const gap = main.getBoundingClientRect().bottom - boardEl.getBoundingClientRect().bottom
      main.style.setProperty('--coach-board-bottom', `${Math.max(0, Math.round(gap))}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(main)
    observer.observe(boardEl)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(id)
  }, [toast])

  const [bubbleAt, setBubbleAt] = useState<Point | null>(null)
  useEffect(() => {
    if (!celebrating) return
    const base = model.base ? boardApiRef.current?.screenOf(`${model.base}#1`) : null
    setBubbleAt(base ? fromBoard(base) : null)
    const id = window.setTimeout(() => setCelebrating(false), 2200)
    return () => window.clearTimeout(id)
  }, [celebrating, model, fromBoard])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        askHelpRef.current()
        return
      }
      if (e.key !== 'Escape') return
      if (menuRef.current) closeMenu()
      else if (closeUpRef.current && !linkingRef.current && !inspectRef.current) boardApiRef.current?.exitFocus()
      setTooltip(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeMenu])

  const restart = async () => {
    setRestartPending(true)
    try {
      await chainRef.current
      const { progress: fresh } = await restartAttempt(slug)
      finishShown.current = false
      applyServer(fresh)
      setFeedback(null)
      setGuideOpened(false)
      setPhase('playing')
      onAgainHandled()
    } catch (err) {
      if (err instanceof SignInRequiredError) onSignInLost()
      else setOffline(true)
    } finally {
      setRestartPending(false)
    }
  }

  const built = progressCount(model, board)
  const nudge = coach.mode !== 'on' && mistakes >= 3 && !guideOpened
  const tiles = trayTiles(model, board, loose)
  const linkingKind = linking ? model.anchorsOf(parseKey(linking).part.device).find((a) => a.id === parseKey(linking).anchor)?.kind : null
  const hint = aligning
    ? t('sim.hint.turn')
    : pulling
      ? t('sim.pullHint')
      : linkingKind
        ? t('sim.cableHint', { kind: t(`anchor.${linkingKind}`).toLowerCase() })
        : held && boardApi?.heldFree
          ? t('sim.hint.held')
          : null

  const markGuide = () => {
    try {
      sessionStorage.setItem(guideKey(slug, progress.attempt), '1')
    } catch {
    }
    setGuideOpened(true)
  }

  return (
    <div className="mission">
      <MissionBar
        slug={slug}
        name={session.caseStudy.name}
        progress={built}
        total={model.goal.length}
        seconds={phase === 'done' ? progress.activeSeconds : seconds}
        estimatedMinutes={session.caseStudy.estimatedMinutes}
        nudgeGuide={nudge}
        coachEnabled={coach.enabled}
        onToggleCoach={() => void coach.setEnabled(!coach.enabled)}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((on) => !on)}
        onExit={() => {}}
        onGuide={markGuide}
        onPhoto={() => setPhotoOpen(true)}
      />
      <div className="mission__main" ref={mainRef}>
        <div className="mission__work" ref={workRef}>
          <div
            className={`mission__board board ${webgl === 'none' ? 'board--flat' : ''} ${ghost ? 'is-dropping' : ''}`.trim()}
            ref={boardElRef}
            aria-label={t('sim.boardLabel')}
            role="group"
          >
            {webgl === 'loading' && <p className="board__status">{t('sim.loading3d')}</p>}
            {webgl === 'none' && <p className="board__status board__status--flat">{t('sim.noWebgl')}</p>}
            {webgl === 'ready' && (
              <BoardViews
                closeUp={
                  closeUp
                    ? { name: closeUpName(closeUp.key), angle: closeUp.angle, spinning: closeUp.spinning }
                    : null
                }
                onView={(which) => boardApi?.view(which)}
                onSide={(side) => boardApi?.jumpTo(side)}
                onSpin={() => boardApi?.setSpin(!closeUp?.spinning)}
                onReset={() => boardApi?.resetFocus()}
                onBack={() => boardApi?.exitFocus()}
              />
            )}
            <BoardMirror parts={mirrorParts} visible={webgl === 'none'} onOpen={mirrorOpen} onFocusKey={mirrorFocus} />
          </div>
          <FeedbackBox
            feedback={offline ? { tone: 'warn', text: t('sim.offline') } : coach.mode === 'off' ? feedback : null}
            hint={hint}
          />
          <PartsTray
            tiles={tiles}
            thumbs={thumbs}
            onOpen={openFromTray}
            onDragStart={trayDragStart}
            onDragMove={trayDragMove}
            onDragEnd={trayDragEnd}
            onHover={trayHover}
          />

          <DeviceTooltip content={tooltipContent} at={tooltip?.at ?? null} />
          {menu && (
            <ActionMenu
              title={t('menu.label', { name: partLabel(menu.part) })}
              at={menu.at}
              up={menu.up}
              items={menu.pick ? null : options.map((o) => ({ id: o.id, label: optionLabel(menu.part, o) }))}
              pick={
                menu.pick
                  ? {
                      label: tx.actionLabel(menu.pick.option.action),
                      targets: menu.pick.targets.map(
                        (target): TargetItem => ({
                          key: anchorKey(target.ref),
                          label: `${partLabel(target.ref)} · ${tx.anchorLabel(target.ref.device, target.ref.anchor)}`,
                          free: target.free,
                        }),
                      ),
                    }
                  : null
              }
              onChoose={chooseOption}
              onPick={pickTarget}
              onTargetFocus={(key) => {
                boardApi?.highlight(key)
                if (!key) return
                const pick = menu.pick
                const { part, anchor } = parseKey(key)
                const intent = pick && anchor ? intentFor(menu.part, pick.option, { ...part, anchor }) : null
                coach.aim(partKey(menu.part), predictError(model, boardRef.current, intent))
              }}
              onClose={closeMenu}
              onLook={
                webgl === 'ready' && (hasDeviceModel(kitSlug, menu.part.device) || isScenery(model, menu.part.device))
                  ? () => lookCloser(menu.part)
                  : undefined
              }
            />
          )}
          {held && !menu && phase === 'playing' && (
            <div className="held-tools" style={{ left: held.at.x, top: held.at.y }}>
              <button
                type="button"
                className="held-tools__btn"
                aria-label={t('sim.moreActions', { name: partLabel(parseKey(held.key).part) })}
                onClick={() => openMenu(parseKey(held.key).part, held.at)}
              >
                ⋯
              </button>
              {boardApi?.heldFree && (
                <button type="button" className="held-tools__btn held-tools__btn--text" onClick={() => boardApi.putDownHeld()}>
                  {t('sim.putDown')}
                </button>
              )}
            </div>
          )}
          {hold && (
            <span
              className="hold-ring"
              style={{ left: hold.at.x, top: hold.at.y, ['--progress' as string]: `${Math.round(hold.progress * 360)}deg` }}
              aria-hidden="true"
            />
          )}
          {ghost && (
            <span className="parts-tray__ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
              {thumbs[ghost.device] ? <img src={thumbs[ghost.device]} alt="" /> : tx.deviceName(ghost.device)}
            </span>
          )}
          {celebrating && (
            <p className="speech-bubble" style={bubbleAt ? { left: bubbleAt.x, top: bubbleAt.y } : undefined}>
              {t('sim.itWorks')}
            </p>
          )}
          {phase === 'intro' && <IntroCard mission={session.caseStudy.mission} onStart={() => setPhase('playing')} />}
          {phase === 'restart' && (
            <RestartScreen
              pending={restartPending}
              onRestart={() => void restart()}
              onCancel={() => navigate('/practice')}
            />
          )}
        </div>
        <OutputPanel image={session.caseStudy.outputImage} onOpen={() => setPhotoOpen(true)} />
        <CoachCorner
          coach={coach}
          screenOf={screenOfKey}
          dimmed={!!menu || !!tooltip}
          asleep={phase !== 'playing' || photoOpen}
          onHelp={askHelp}
        />
      </div>

      {kitSlug && (
        <DeviceInspector
          kitSlug={kitSlug}
          device={inspect ? (model.devices.find((d) => d.slug === inspect.device) ?? null) : null}
          onClose={closeInspector}
        />
      )}
      <PhotoDialog image={session.caseStudy.outputImage} open={photoOpen} onClose={() => setPhotoOpen(false)} />
      {phase === 'done' && (
        <CompletionDialog
          slug={slug}
          image={session.caseStudy.outputImage}
          seconds={progress.activeSeconds}
          mistakes={progress.mistakes}
          bestSeconds={progress.bestSeconds}
          attempt={progress.attempt}
          onAgain={() => setPhase('restart')}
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
