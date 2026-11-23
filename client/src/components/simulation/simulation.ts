import { type Fact, type FactAction, type FactEnd, type PracticeAction, type SessionDevice } from '../../api/types'
import { type AnchorInfo, type AnchorKind } from '../../three/kitSlugs'

export type PartRef = { device: string; instance: number }
export type AnchorRef = PartRef & { anchor: string }

export type PlaceAction = 'insert' | 'attach' | 'mount' | 'connect'
export type JoinAction = 'connect_cable' | 'connect_wire' | 'plug_in'
export type FastenAction = 'tighten' | 'secure' | 'push'

export const PLACE_ACTIONS: readonly PlaceAction[] = ['insert', 'attach', 'mount', 'connect']
export const JOIN_ACTIONS: readonly JoinAction[] = ['connect_cable', 'connect_wire', 'plug_in']

export const PLACE_KIND: Record<PlaceAction, AnchorKind> = {
  insert: 'slot',
  attach: 'spot',
  mount: 'mount',
  connect: 'connector',
}
export const placeActionFor = (kind: AnchorKind): PlaceAction | null =>
  (Object.keys(PLACE_KIND) as PlaceAction[]).find((a) => PLACE_KIND[a] === kind) ?? null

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

export type SimModel = {
  devices: SessionDevice[]
  base: string | null
  scenery: readonly string[]
  anchorsOf: (part: string) => readonly AnchorInfo[]
  start: Fact[]
  goal: Fact[]
}

export const partKey = (p: PartRef) => `${p.device}#${p.instance}`
export const anchorKey = (a: AnchorRef) => `${partKey(a)}@${a.anchor}`
const endKey = (e: FactEnd | undefined) => (e ? `${e.device}#${e.instance}@${e.anchor ?? ''}` : '-')
/** A fact's identity. A wire or cable is the same whichever end it was started from. */
export const factKey = (f: Fact) => {
  const ends = [endKey(f.subject), endKey(f.target)]
  if (f.action === 'connect_wire' || f.action === 'connect_cable') ends.sort()
  return `${f.action}|${ends[0]}|${ends[1]}`
}

const samePart = (a: PartRef, b: PartRef) => a.device === b.device && a.instance === b.instance
const sameAnchor = (end: FactEnd | undefined, a: AnchorRef) =>
  !!end && samePart(end, a) && end.anchor === a.anchor
const end = (p: PartRef, anchor: string | null = null): FactEnd => ({ device: p.device, instance: p.instance, anchor })
const toPart = (e: FactEnd): PartRef => ({ device: e.device, instance: e.instance })

export const isPlace = (f: Fact) => (PLACE_ACTIONS as readonly string[]).includes(f.action)
export const isJoin = (f: Fact) => (JOIN_ACTIONS as readonly string[]).includes(f.action)

export function errorFacts(board: Fact[], start: Fact[], goal: Fact[]): Fact[] {
  const allowed = new Set([...start, ...goal].map(factKey))
  return board.filter((f) => !allowed.has(factKey(f)))
}

export const isError = (model: SimModel, fact: Fact) => errorFacts([fact], model.start, model.goal).length > 0

export function progressCount(model: SimModel, board: Fact[]): number {
  const present = new Set(board.map(factKey))
  return model.goal.filter((f) => present.has(factKey(f))).length
}

export function isDone(model: SimModel, board: Fact[]): boolean {
  return (
    model.goal.length > 0 &&
    progressCount(model, board) === model.goal.length &&
    errorFacts(board, model.start, model.goal).length === 0
  )
}

export const isBase = (model: SimModel, p: PartRef) => p.device === model.base && p.instance === 1
export const isScenery = (model: SimModel, device: string) => model.scenery.includes(device)

export const placementOf = (board: Fact[], p: PartRef) =>
  board.find((f) => isPlace(f) && samePart(f.subject, p) && f.subject.anchor === null)

export const isOnBoard = (model: SimModel, board: Fact[], p: PartRef) =>
  isBase(model, p) || isScenery(model, p.device) || !!placementOf(board, p)

export const allParts = (model: SimModel): PartRef[] =>
  model.devices.flatMap((d) => Array.from({ length: d.quantity }, (_, i) => ({ device: d.slug, instance: i + 1 })))

export const boardParts = (model: SimModel, board: Fact[]): PartRef[] => [
  ...model.scenery.map((device) => ({ device, instance: 1 })),
  ...allParts(model).filter((p) => isOnBoard(model, board, p)),
]

/** The next part of this device still in the tray. `loose` lists parts lying on the mat, out of the tray but not joined. */
export function nextInTray(model: SimModel, board: Fact[], device: string, loose: readonly string[] = []): PartRef | null {
  return allParts(model).find((p) => p.device === device && !isOnBoard(model, board, p) && !loose.includes(partKey(p))) ?? null
}

export function occupantOf(board: Fact[], a: AnchorRef): Fact | undefined {
  return board.find(
    (f) =>
      (isPlace(f) && sameAnchor(f.target, a)) ||
      (isJoin(f) && (sameAnchor(f.target, a) || sameAnchor(f.subject, a))),
  )
}

export const fastenedAt = (board: Fact[], a: AnchorRef) =>
  board.find((f) => (f.action === 'tighten' || f.action === 'secure' || f.action === 'push') && sameAnchor(f.subject, a))

export const fastenersOf = (board: Fact[], p: PartRef) =>
  board.filter((f) => (f.action === 'tighten' || f.action === 'secure') && samePart(f.subject, p))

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

function withoutPart(board: Fact[], p: PartRef): { board: Fact[]; removed: Fact[] } {
  const gone = subtree(board, p)
  const touches = (f: Fact) => gone.some((g) => samePart(f.subject, g) || (f.target && samePart(f.target, g)))
  return { board: board.filter((f) => !touches(f)), removed: board.filter(touches) }
}

export type Intent =
  | { action: PlaceAction; part: PartRef; target: AnchorRef }
  | { action: JoinAction; from: AnchorRef; to: AnchorRef }
  | { action: FastenAction; anchor: AnchorRef }
  | { action: 'loosen' | 'pull' | 'unplug'; anchor: AnchorRef }
  | { action: 'remove' | 'detach'; part: PartRef }

export type Feedback = {
  tone: 'error' | 'warn' | 'ok'
  key: string
  params: Record<string, FeedbackValue>
}
export type FeedbackValue = string | { device: string } | { anchor: string; on?: string } | { action: PracticeAction }

export type Outcome =
  | { kind: 'applied'; board: Fact[]; added: Fact[]; removed: Fact[]; mistake: boolean; feedback: Feedback | null }
  | { kind: 'warning'; feedback: Feedback; flash: string[] }
  | { kind: 'refused'; feedback: Feedback; flash: string[]; tried: Fact }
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

export function refusalFeedback(fact: Fact): Feedback {
  const device = { device: fact.subject.device }
  switch (fact.action) {
    case 'insert':
    case 'mount':
    case 'attach':
    case 'connect':
      return { tone: 'warn', key: 'sim.refuse.place', params: { device } }
    case 'connect_cable':
      return { tone: 'warn', key: 'sim.refuse.cable', params: {} }
    case 'connect_wire':
      return { tone: 'warn', key: 'sim.refuse.wire', params: {} }
    case 'plug_in':
      return { tone: 'warn', key: 'sim.refuse.plug', params: {} }
    case 'tighten':
      return { tone: 'warn', key: 'sim.refuse.tighten', params: {} }
    case 'secure':
      return { tone: 'warn', key: 'sim.refuse.secure', params: { device } }
    case 'push':
      return { tone: 'warn', key: 'sim.refuse.push', params: {} }
  }
}

const sameEnd = (a: FactEnd | undefined, b: FactEnd | undefined) =>
  !a || !b ? a === b : a.device === b.device && a.instance === b.instance && (a.anchor ?? null) === (b.anchor ?? null)

/** A place join is the start or goal fact with the same part and spot, whatever action the drop was read as. */
function allowedPlace(model: SimModel, fact: Fact): Fact | null {
  return [...model.start, ...model.goal].find((f) => isPlace(f) && sameEnd(f.subject, fact.subject) && sameEnd(f.target, fact.target)) ?? null
}

function flashOf(fact: Fact): string[] {
  const keyOf = (x: FactEnd) => (x.anchor ? `${partKey(x)}@${x.anchor}` : partKey(x))
  return fact.target ? [keyOf(fact.subject), keyOf(fact.target)] : [keyOf(fact.subject)]
}

function applied(model: SimModel, board: Fact[], added: Fact[], removed: Fact[]): Outcome {
  const wrong = added.find((f) => isError(model, f))
  if (wrong) return { kind: 'refused', feedback: refusalFeedback(wrong), flash: flashOf(wrong), tried: wrong }
  return { kind: 'applied', board, added, removed, mistake: false, feedback: null }
}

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
        const fastened = fastenedWarning(board, part)
        if (fastened) return fastened
        ;({ board: next, removed } = withoutPart(board, part))
      }
      const tried: Fact = { action: intent.action, subject: end(part), target: end(target, target.anchor) }
      const fact = allowedPlace(model, tried) ?? tried
      if (isError(model, fact)) return applied(model, board, [fact], [])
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
      if (samePart(from, to) && (intent.action !== 'connect_wire' || from.anchor === to.anchor)) return { kind: 'ignored' }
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

export function pullOffIntent(board: Fact[], part: PartRef): Intent | null {
  const placement = placementOf(board, part)
  if (!placement?.target) return null
  return { action: UNDONE_BY[placement.action] as 'remove' | 'detach', part }
}

export type MenuOption = {
  id: string
  action: PracticeAction
  anchor: string | null
  pick: 'place' | 'join' | null
}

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

export function anchorOptions(model: SimModel, board: Fact[], a: AnchorRef, kind = kindOf(model, a)): MenuOption[] {
  if (!kind || !isOnBoard(model, board, a)) return []
  if (isScenery(model, a.device) && kind !== 'pin' && kind !== 'port') return []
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

export type TargetOption = { ref: AnchorRef; free: boolean }

export function placeTargets(model: SimModel, board: Fact[], part: PartRef, action: PlaceAction): TargetOption[] {
  const own = subtree(board, part)
  return boardParts(model, board)
    .filter((p) => !own.some((o) => samePart(o, p)))
    .flatMap((p) =>
      model.anchorsOf(p.device)
        .filter((info) => info.kind === PLACE_KIND[action])
        .map((info) => {
          const ref = { ...p, anchor: info.id }
          return { ref, free: !occupantOf(board, ref) }
        }),
    )
}

export function joinTargets(model: SimModel, board: Fact[], from: AnchorRef, action: JoinAction): TargetOption[] {
  const toKind: AnchorKind = action === 'connect_wire' ? 'pin' : 'port'
  return boardParts(model, board)
    .filter((p) => action === 'connect_wire' || !samePart(p, from))
    .flatMap((p) =>
      model.anchorsOf(p.device)
        .filter((info) => info.kind === toKind && !(samePart(p, from) && info.id === from.anchor))
        .map((info) => {
          const ref = { ...p, anchor: info.id }
          return { ref, free: !occupantOf(board, ref) }
        }),
    )
}

export const joinActionFor = (kind: AnchorKind | undefined): JoinAction | null =>
  kind === 'port' ? 'connect_cable' : kind === 'pin' ? 'connect_wire' : kind === 'plug' ? 'plug_in' : null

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

export type TrayTile = {
  device: SessionDevice
  left: number
  onBoard: boolean
  wrong: boolean
}

export function trayTiles(model: SimModel, board: Fact[], loose: readonly string[] = []): TrayTile[] {
  const errors = errorFacts(board, model.start, model.goal)
  return model.devices.map((device) => {
    const parts = allParts(model).filter((p) => p.device === device.slug)
    const placed = parts.filter((p) => isOnBoard(model, board, p) || loose.includes(partKey(p)))
    return {
      device,
      left: parts.length - placed.length,
      onBoard: placed.length > 0,
      wrong: errors.some((f) => isPlace(f) && f.subject.device === device.slug),
    }
  })
}

export type StateLine = { key: string; params: Feedback['params']; wrong: boolean }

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

/** The board to start from. Wrong facts saved before joins were refused are dropped, with what hung on them. */
export function initialBoard(model: SimModel, saved: Fact[] | null): Fact[] {
  if (!saved) return model.start.map((f) => ({ ...f }))
  let board = saved.filter((f) => !isError(model, f))
  for (let changed = true; changed; ) {
    const kept = board.filter((f) => {
      const ends = isPlace(f) ? [f.target] : [f.subject, f.target]
      return ends.every((x) => !x || isOnBoard(model, board, toPart(x)))
    })
    changed = kept.length !== board.length
    board = kept
  }
  return board
}
