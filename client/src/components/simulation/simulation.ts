// The rules of the simulation, as pure functions: which actions are possible, the facts each action adds
// or removes, warnings, errors, progress and done. See docs/specs/practice-simulation.md.
// The server only repeats the last two (server/src/simulation/check.ts).
import { type Fact, type FactAction, type FactEnd, type PracticeAction, type SessionDevice } from '../../api/types'
import { type AnchorInfo, type AnchorKind } from '../../three/kitSlugs'

/** One physical part on the board: a device and which one. */
export type PartRef = { device: string; instance: number }
/** A named spot on a part. */
export type AnchorRef = PartRef & { anchor: string }

export type PlaceAction = 'insert' | 'attach' | 'mount' | 'connect'
export type JoinAction = 'connect_cable' | 'connect_wire' | 'plug_in'
export type FastenAction = 'tighten' | 'secure' | 'push'

export const PLACE_ACTIONS: readonly PlaceAction[] = ['insert', 'attach', 'mount', 'connect']
export const JOIN_ACTIONS: readonly JoinAction[] = ['connect_cable', 'connect_wire', 'plug_in']

/** The anchor kind each placing action drops onto. */
export const PLACE_KIND: Record<PlaceAction, AnchorKind> = {
  insert: 'slot',
  attach: 'spot',
  mount: 'mount',
  connect: 'connector',
}
/** The placing action for a drop onto an anchor of this kind, if any. */
export const placeActionFor = (kind: AnchorKind): PlaceAction | null =>
  (Object.keys(PLACE_KIND) as PlaceAction[]).find((a) => PLACE_KIND[a] === kind) ?? null

/** The opposite of each fact action: how a student fixes it. */
export const UNDONE_BY: Record<FactAction, PracticeAction> = {
  connect: 'detach',
  connect_cable: 'unplug',
  connect_wire: 'unplug',
  plug_in: 'unplug',
  insert: 'remove',
  attach: 'detach',
  mount: 'remove',
  secure: 'pull',
  tighten: 'loosen',
  push: 'pull',
}

const FASTEN_KIND: Record<FastenAction, AnchorKind> = { tighten: 'screw', secure: 'latch', push: 'button' }

/** What the simulation knows about a case. */
export type SimModel = {
  devices: SessionDevice[]
  /** The device in the middle of the mat (always on the board), if the kit has one */
  base: string | null
  /** Scenery parts on the mat, like the module panel */
  scenery: readonly string[]
  anchorsOf: (part: string) => readonly AnchorInfo[]
  start: Fact[]
  goal: Fact[]
}

// ---------- Keys and comparisons ----------

export const partKey = (p: PartRef) => `${p.device}#${p.instance}`
export const anchorKey = (a: AnchorRef) => `${partKey(a)}@${a.anchor}`
const endKey = (e: FactEnd | undefined) => (e ? `${e.device}#${e.instance}@${e.anchor ?? ''}` : '-')
/** Equal for two facts exactly when they mean the same thing (same as the server's). */
export const factKey = (f: Fact) => `${f.action}|${endKey(f.subject)}|${endKey(f.target)}`

const samePart = (a: PartRef, b: PartRef) => a.device === b.device && a.instance === b.instance
const sameAnchor = (end: FactEnd | undefined, a: AnchorRef) =>
  !!end && samePart(end, a) && end.anchor === a.anchor
const end = (p: PartRef, anchor: string | null = null): FactEnd => ({ device: p.device, instance: p.instance, anchor })
const toPart = (e: FactEnd): PartRef => ({ device: e.device, instance: e.instance })

export const isPlace = (f: Fact) => (PLACE_ACTIONS as readonly string[]).includes(f.action)
export const isJoin = (f: Fact) => (JOIN_ACTIONS as readonly string[]).includes(f.action)

// ---------- Errors, progress, done ----------

/** The facts on the board that are neither in the start nor in the goal. */
export function errorFacts(board: Fact[], start: Fact[], goal: Fact[]): Fact[] {
  const allowed = new Set([...start, ...goal].map(factKey))
  return board.filter((f) => !allowed.has(factKey(f)))
}

export const isError = (model: SimModel, fact: Fact) => errorFacts([fact], model.start, model.goal).length > 0

/** How many goal facts are on the board. */
export function progressCount(model: SimModel, board: Fact[]): number {
  const present = new Set(board.map(factKey))
  return model.goal.filter((f) => present.has(factKey(f))).length
}

/** Every goal fact is on the board and nothing is an error. */
export function isDone(model: SimModel, board: Fact[]): boolean {
  return (
    model.goal.length > 0 &&
    progressCount(model, board) === model.goal.length &&
    errorFacts(board, model.start, model.goal).length === 0
  )
}

// ---------- Reading the board ----------

export const isBase = (model: SimModel, p: PartRef) => p.device === model.base && p.instance === 1
export const isScenery = (model: SimModel, device: string) => model.scenery.includes(device)

/** The fact that places a part, if it is placed. */
export const placementOf = (board: Fact[], p: PartRef) =>
  board.find((f) => isPlace(f) && samePart(f.subject, p) && f.subject.anchor === null)

export const isOnBoard = (model: SimModel, board: Fact[], p: PartRef) =>
  isBase(model, p) || isScenery(model, p.device) || !!placementOf(board, p)

/** Every part instance of the case, in tray order. */
export const allParts = (model: SimModel): PartRef[] =>
  model.devices.flatMap((d) => Array.from({ length: d.quantity }, (_, i) => ({ device: d.slug, instance: i + 1 })))

/** The parts that are on the board: the base, scenery and placed parts. */
export const boardParts = (model: SimModel, board: Fact[]): PartRef[] => [
  ...model.scenery.map((device) => ({ device, instance: 1 })),
  ...allParts(model).filter((p) => isOnBoard(model, board, p)),
]

/** The first instance of a device still in the tray. */
export function nextInTray(model: SimModel, board: Fact[], device: string): PartRef | null {
  return allParts(model).find((p) => p.device === device && !isOnBoard(model, board, p)) ?? null
}

/** What occupies an anchor: a part placed on it, or a cable, wire or plug at it. */
export function occupantOf(board: Fact[], a: AnchorRef): Fact | undefined {
  return board.find(
    (f) =>
      (isPlace(f) && sameAnchor(f.target, a)) ||
      (isJoin(f) && (sameAnchor(f.target, a) || sameAnchor(f.subject, a))),
  )
}

/** The fastening fact (tighten, secure, push) on an anchor. */
export const fastenedAt = (board: Fact[], a: AnchorRef) =>
  board.find((f) => (f.action === 'tighten' || f.action === 'secure' || f.action === 'push') && sameAnchor(f.subject, a))

/** Screws and latches that hold a part in place. */
export const fastenersOf = (board: Fact[], p: PartRef) =>
  board.filter((f) => (f.action === 'tighten' || f.action === 'secure') && samePart(f.subject, p))

/** The part and everything placed on it, recursively. */
function subtree(board: Fact[], root: PartRef): PartRef[] {
  const found: PartRef[] = [root]
  for (let i = 0; i < found.length; i++) {
    const parent = found[i] as PartRef
    for (const f of board) {
      if (isPlace(f) && f.target && samePart(f.target, parent) && !found.some((p) => samePart(p, f.subject))) {
        found.push(toPart(f.subject))
      }
    }
  }
  return found
}

/** Removing a part takes everything attached, placed or connected to it with it, as in real life. */
function withoutPart(board: Fact[], p: PartRef): { board: Fact[]; removed: Fact[] } {
  const gone = subtree(board, p)
  const touches = (f: Fact) => gone.some((g) => samePart(f.subject, g) || (f.target && samePart(f.target, g)))
  return { board: board.filter((f) => !touches(f)), removed: board.filter(touches) }
}

// ---------- Actions ----------

/** What the student asked for, by gesture or through the menu. */
export type Intent =
  | { action: PlaceAction; part: PartRef; target: AnchorRef }
  | { action: JoinAction; from: AnchorRef; to: AnchorRef }
  | { action: FastenAction; anchor: AnchorRef }
  | { action: 'loosen' | 'pull' | 'unplug'; anchor: AnchorRef }
  | { action: 'remove' | 'detach'; part: PartRef }

/** A message key with its values. The names in `params` are filled in by the page. */
export type Feedback = {
  tone: 'error' | 'warn' | 'ok'
  key: string
  params: Record<string, FeedbackValue>
}
/** A value to show in a message: plain text, a device's name, an anchor's label or an action's label. */
export type FeedbackValue = string | { device: string } | { anchor: string; on?: string } | { action: PracticeAction }

export type Outcome =
  | { kind: 'applied'; board: Fact[]; added: Fact[]; removed: Fact[]; mistake: boolean; feedback: Feedback | null }
  | { kind: 'warning'; feedback: Feedback; flash: string[] }
  | { kind: 'ignored' }

const warn = (key: string, flash: string[], params: Feedback['params'] = {}): Outcome => ({
  kind: 'warning',
  feedback: { tone: 'warn', key, params },
  flash,
})

function takenWarning(board: Fact[], a: AnchorRef): Outcome | null {
  const occupant = occupantOf(board, a)
  if (!occupant) return null
  return warn(isJoin(occupant) ? 'sim.warn.takenCable' : 'sim.warn.takenPart', [anchorKey(a)], { anchor: { anchor: a.anchor, on: a.device } })
}

function fastenedWarning(board: Fact[], p: PartRef): Outcome | null {
  const fastener = fastenersOf(board, p)[0]
  if (!fastener) return null
  const flash = [partKey(p), anchorKey({ ...p, anchor: fastener.subject.anchor ?? '' })]
  return warn(fastener.action === 'tighten' ? 'sim.warn.screwed' : 'sim.warn.latched', flash, { device: { device: p.device } })
}

const kindOf = (model: SimModel, a: AnchorRef) => model.anchorsOf(a.device).find((x) => x.id === a.anchor)?.kind

/** The error message for a wrong fact, naming its fix. */
export function errorFeedback(fact: Fact): Feedback {
  const device = { device: fact.subject.device }
  switch (fact.action) {
    case 'insert':
    case 'mount':
      return { tone: 'error', key: 'sim.err.placeRemove', params: { device } }
    case 'attach':
    case 'connect':
      return { tone: 'error', key: 'sim.err.placeDetach', params: { device } }
    case 'connect_cable':
      return { tone: 'error', key: 'sim.err.cable', params: {} }
    case 'connect_wire':
      return { tone: 'error', key: 'sim.err.wire', params: {} }
    case 'plug_in':
      return { tone: 'error', key: 'sim.err.plug', params: {} }
    case 'tighten':
      return { tone: 'error', key: 'sim.err.tighten', params: {} }
    case 'secure':
      return { tone: 'error', key: 'sim.err.secure', params: { device } }
    case 'push':
      return { tone: 'error', key: 'sim.err.push', params: {} }
  }
}

function applied(model: SimModel, board: Fact[], added: Fact[], removed: Fact[]): Outcome {
  const newError = added.find((f) => isError(model, f))
  const fixed = removed.some((f) => isError(model, f))
  return {
    kind: 'applied',
    board,
    added,
    removed,
    mistake: !!newError,
    feedback: newError ? errorFeedback(newError) : fixed ? { tone: 'ok', key: 'sim.fixed', params: {} } : null,
  }
}

/** Does an action: the new board and its feedback, a warning that changes nothing, or nothing at all. */
export function applyIntent(model: SimModel, board: Fact[], intent: Intent): Outcome {
  switch (intent.action) {
    case 'insert':
    case 'attach':
    case 'mount':
    case 'connect': {
      const { part, target } = intent
      if (!isOnBoard(model, board, target) || kindOf(model, target) !== PLACE_KIND[intent.action]) return { kind: 'ignored' }
      if (isBase(model, part) || isScenery(model, part.device)) return { kind: 'ignored' }
      if (subtree(board, part).some((p) => samePart(p, target))) return warn('sim.warn.self', [partKey(part)])
      const current = placementOf(board, part)
      if (current?.target && sameAnchor(current.target, target)) return { kind: 'ignored' }
      const taken = takenWarning(board, target)
      if (taken) return taken
      let next = board
      let removed: Fact[] = []
      if (current) {
        // Moving a part on the board: it must be loose, and what was connected to it comes off.
        const fastened = fastenedWarning(board, part)
        if (fastened) return fastened
        ;({ board: next, removed } = withoutPart(board, part))
      }
      const fact: Fact = { action: intent.action, subject: end(part), target: end(target, target.anchor) }
      return applied(model, [...next, fact], [fact], removed)
    }

    case 'connect_cable':
    case 'connect_wire':
    case 'plug_in': {
      const { from, to } = intent
      const kinds: Record<JoinAction, [AnchorKind, AnchorKind]> = {
        connect_cable: ['port', 'port'],
        connect_wire: ['pin', 'pin'],
        plug_in: ['plug', 'port'],
      }
      const [fromKind, toKind] = kinds[intent.action]
      if (kindOf(model, from) !== fromKind || kindOf(model, to) !== toKind) return { kind: 'ignored' }
      if (samePart(from, to)) return { kind: 'ignored' }
      for (const p of [from, to]) {
        if (!isOnBoard(model, board, p)) return warn('sim.warn.notPlaced', [partKey(p)], { device: { device: p.device } })
      }
      const taken = takenWarning(board, from) ?? takenWarning(board, to)
      if (taken) return taken
      const fact: Fact = { action: intent.action, subject: end(from, from.anchor), target: end(to, to.anchor) }
      return applied(model, [...board, fact], [fact], [])
    }

    case 'tighten':
    case 'secure':
    case 'push': {
      const { anchor } = intent
      if (kindOf(model, anchor) !== FASTEN_KIND[intent.action]) return { kind: 'ignored' }
      if (!isOnBoard(model, board, anchor)) {
        return warn(intent.action === 'tighten' ? 'sim.warn.nothingToHold' : 'sim.warn.notPlaced', [anchorKey(anchor)], {
          device: { device: anchor.device },
        })
      }
      if (fastenedAt(board, anchor)) return { kind: 'ignored' }
      const fact: Fact = { action: intent.action, subject: end(anchor, anchor.anchor) }
      return applied(model, [...board, fact], [fact], [])
    }

    case 'loosen':
    case 'pull': {
      const allowed: FactAction[] = intent.action === 'loosen' ? ['tighten'] : ['secure', 'push']
      const fact = board.find((f) => allowed.includes(f.action) && sameAnchor(f.subject, intent.anchor))
      if (!fact) return { kind: 'ignored' }
      return applied(model, board.filter((f) => f !== fact), [], [fact])
    }

    case 'unplug': {
      const fact = board.find(
        (f) => isJoin(f) && (sameAnchor(f.subject, intent.anchor) || sameAnchor(f.target, intent.anchor)),
      )
      if (!fact) return { kind: 'ignored' }
      return applied(model, board.filter((f) => f !== fact), [], [fact])
    }

    case 'remove':
    case 'detach': {
      const { part } = intent
      if (!placementOf(board, part)) return { kind: 'ignored' }
      const fastened = fastenedWarning(board, part)
      if (fastened) return fastened
      const { board: next, removed } = withoutPart(board, part)
      return applied(model, next, [], removed)
    }
  }
}

// ---------- What can be done now (the action menu) ----------

/** One line of the action menu. Options with `pick` need a target next. */
export type MenuOption = {
  id: string
  action: PracticeAction
  /** The part's anchor the action starts from, for anchor actions */
  anchor: string | null
  pick: 'place' | 'join' | null
}

/** The actions possible for a part right now (impossible ones are not offered). */
export function partOptions(model: SimModel, board: Fact[], part: PartRef): MenuOption[] {
  const options: MenuOption[] = []
  const onBoard = isOnBoard(model, board, part)
  const placement = placementOf(board, part)
  if (!isBase(model, part) && !isScenery(model, part.device)) {
    if (placement) {
      options.push({ id: 'undo', action: UNDONE_BY[placement.action] as 'remove' | 'detach', anchor: null, pick: null })
    } else {
      for (const action of PLACE_ACTIONS) {
        if (placeTargets(model, board, part, action).length > 0) options.push({ id: action, action, anchor: null, pick: 'place' })
      }
    }
  }
  if (!onBoard) return options
  for (const info of model.anchorsOf(part.device)) {
    const a: AnchorRef = { ...part, anchor: info.id }
    options.push(...anchorOptions(model, board, a, info.kind))
  }
  return options
}

/** The actions possible at one anchor of a part on the board. */
export function anchorOptions(model: SimModel, board: Fact[], a: AnchorRef, kind = kindOf(model, a)): MenuOption[] {
  if (!kind || !isOnBoard(model, board, a) || isScenery(model, a.device)) return []
  const option = (action: PracticeAction, pick: MenuOption['pick'] = null): MenuOption => ({
    id: `${action}@${a.anchor}`,
    action,
    anchor: a.anchor,
    pick,
  })
  const joined = board.some((f) => isJoin(f) && (sameAnchor(f.subject, a) || sameAnchor(f.target, a)))
  const fastened = fastenedAt(board, a)
  switch (kind) {
    case 'port':
      return [joined ? option('unplug') : option('connect_cable', 'join')]
    case 'pin':
      return [joined ? option('unplug') : option('connect_wire', 'join')]
    case 'plug':
      return [joined ? option('unplug') : option('plug_in', 'join')]
    case 'screw':
      return [option(fastened ? 'loosen' : 'tighten')]
    case 'latch':
      return [option(fastened ? 'pull' : 'secure')]
    case 'button':
      return [option(fastened ? 'pull' : 'push')]
    default:
      return []
  }
}

/** A spot the student may pick. `free` ones glow; taken ones can still be picked and give a warning. */
export type TargetOption = { ref: AnchorRef; free: boolean }

/** Every physically possible place for a part, right or wrong. Never the part itself or what sits on it. */
export function placeTargets(model: SimModel, board: Fact[], part: PartRef, action: PlaceAction): TargetOption[] {
  const own = subtree(board, part)
  return boardParts(model, board)
    .filter((p) => !isScenery(model, p.device) && !own.some((o) => samePart(o, p)))
    .flatMap((p) =>
      model.anchorsOf(p.device)
        .filter((info) => info.kind === PLACE_KIND[action])
        .map((info) => {
          const ref = { ...p, anchor: info.id }
          return { ref, free: !occupantOf(board, ref) }
        }),
    )
}

/** Every anchor at the other end of a cable, wire or plug starting at `from`. */
export function joinTargets(model: SimModel, board: Fact[], from: AnchorRef, action: JoinAction): TargetOption[] {
  const toKind: AnchorKind = action === 'connect_wire' ? 'pin' : 'port'
  return boardParts(model, board)
    .filter((p) => !isScenery(model, p.device) && !samePart(p, from))
    .flatMap((p) =>
      model.anchorsOf(p.device)
        .filter((info) => info.kind === toKind)
        .map((info) => {
          const ref = { ...p, anchor: info.id }
          return { ref, free: !occupantOf(board, ref) }
        }),
    )
}

/** The join action that starts from an anchor of this kind. */
export const joinActionFor = (kind: AnchorKind | undefined): JoinAction | null =>
  kind === 'port' ? 'connect_cable' : kind === 'pin' ? 'connect_wire' : kind === 'plug' ? 'plug_in' : null

/** Builds the intent for a menu option and its picked target (if it needs one). */
export function intentFor(part: PartRef, option: MenuOption, target?: AnchorRef): Intent | null {
  const a = option.anchor ? { ...part, anchor: option.anchor } : null
  switch (option.action) {
    case 'insert':
    case 'attach':
    case 'mount':
    case 'connect':
      return target ? { action: option.action, part, target } : null
    case 'connect_cable':
    case 'connect_wire':
    case 'plug_in':
      return a && target ? { action: option.action, from: a, to: target } : null
    case 'tighten':
    case 'secure':
    case 'push':
    case 'loosen':
    case 'pull':
    case 'unplug':
      return a ? { action: option.action, anchor: a } : null
    case 'remove':
    case 'detach':
      return { action: option.action, part }
  }
}

// ---------- The tray and the state lines ----------

export type TrayTile = {
  device: SessionDevice
  /** Instances still in the tray */
  left: number
  onBoard: boolean
  wrong: boolean
}

/** One tile per device of the case, in position order. */
export function trayTiles(model: SimModel, board: Fact[]): TrayTile[] {
  const errors = errorFacts(board, model.start, model.goal)
  return model.devices.map((device) => {
    const parts = allParts(model).filter((p) => p.device === device.slug)
    const placed = parts.filter((p) => isOnBoard(model, board, p))
    return {
      device,
      left: parts.length - placed.length,
      onBoard: placed.length > 0,
      wrong: errors.some((f) => isPlace(f) && f.subject.device === device.slug),
    }
  })
}

/** A line of a part's state, e.g. "Connected to Bơ · Port 1", red when it is a wrong fact. */
export type StateLine = { key: string; params: Feedback['params']; wrong: boolean }

/** What is true about a part right now, one line per fact. */
export function stateLines(model: SimModel, board: Fact[], part: PartRef): StateLine[] {
  if (isBase(model, part)) return [{ key: 'sim.state.base', params: {}, wrong: false }]
  const placement = placementOf(board, part)
  if (!placement) return [{ key: 'sim.state.tray', params: {}, wrong: false }]
  const lines: StateLine[] = []
  const t = placement.target as FactEnd
  lines.push(
    isScenery(model, t.device)
      ? { key: `sim.state.in.${t.device}`, params: {}, wrong: false }
      : {
          key: `sim.state.${placement.action}`,
          params: { device: { device: t.device }, anchor: { anchor: t.anchor ?? '' } },
          wrong: isError(model, placement),
        },
  )
  for (const f of board) {
    if (f === placement) continue
    if (isJoin(f) && (samePart(f.subject, part) || (f.target && samePart(f.target, part)))) {
      const other = samePart(f.subject, part) ? (f.target as FactEnd) : f.subject
      lines.push({
        key: `sim.state.${f.action}`,
        params: { device: { device: other.device }, anchor: { anchor: other.anchor ?? '' } },
        wrong: isError(model, f),
      })
    } else if (!f.target && samePart(f.subject, part)) {
      lines.push({ key: `sim.state.${f.action}`, params: { anchor: { anchor: f.subject.anchor ?? '' } }, wrong: isError(model, f) })
    }
  }
  return lines
}

/** Facts on an anchor that a student can see in its tooltip. */
export function anchorStateLine(model: SimModel, board: Fact[], a: AnchorRef): StateLine | null {
  const occupant = occupantOf(board, a)
  if (occupant) {
    const other = isPlace(occupant) || !sameAnchor(occupant.subject, a) ? occupant.subject : (occupant.target as FactEnd)
    return { key: 'sim.anchor.used', params: { device: { device: other.device } }, wrong: isError(model, occupant) }
  }
  const fastened = fastenedAt(board, a)
  if (fastened) return { key: `sim.anchor.${fastened.action}`, params: {}, wrong: isError(model, fastened) }
  return null
}

/** The facts to start from: the saved board, or the start facts. */
export const initialBoard = (model: SimModel, saved: Fact[] | null) => saved ?? model.start.map((f) => ({ ...f }))
