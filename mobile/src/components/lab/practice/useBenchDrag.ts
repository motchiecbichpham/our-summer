// Drag and drop on the mobile lab (docs/superpowers/specs/2026-12-15-mobile-lab-drag-design.md): from a shelf tile or
// an item on the 3D bench, to the bench or back to the shelf, with the web's rules (shared `labDrag`). The gestures
// only report window points; what is under a point of the bench comes from the scene (`probe`). One drag at a time.
import { useCallback, useEffect, useRef, useState } from 'react'

import {
  canDrag,
  dragTargets,
  dropPlan,
  labRules,
  pours,
  POUR_MS,
  SHELF,
  unitsIn,
  type DragSource,
  type LabFact,
  type LabRef,
} from '../../../shared'
import { type MoveResult } from './useLabPlay'

/** A tap that ends a drag (a long press let go in place) is not also a tap on the scene for this long. */
export const PICK_AFTER_DRAG_MS = 400

export type Point = { x: number; y: number }
export type Rect = { x: number; y: number; width: number; height: number }
export type DragAreas = { bench: Rect | null; shelf: Rect | null }
export type DragGhost = { slug: string; at: Point; units: number | null }

export type BenchDragOptions = {
  model: labRules.LabModel
  benchRef: { current: LabFact[] }
  /** The bench takes moves (phase `playing`). */
  playing: boolean
  /** Drag is on (the 3D scene is ready and no screen reader runs). */
  enabled: boolean
  perform: (intent: labRules.LabIntent) => MoveResult
  /** Asks the scene what is under a point of the bench. */
  probe: (x: number, y: number, onKey: (key: string | null) => void) => void
  onWarn: (warning: 'into_container') => void
  /** A substance went in and stays in hand: the stepper opens to add more. */
  onAdded: (substance: string, container: LabRef) => void
  /** A drag started (true) or ended (false), with the item it moves. */
  onGesture: (on: boolean, item: string) => void
}

type Pour = { timer: ReturnType<typeof setInterval>; container: string }
/** `poured`: units a liquid poured during this drag (letting go then adds no more). */
type Press = { source: DragSource; item: string; over: string | null; pour: Pour | null; poured: number; probe: number }

const inside = (r: Rect | null, p: Point): r is Rect => !!r && p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height

const itemOfSource = (source: DragSource) => (source.kind === 'shelf' ? source.slug : labRules.parseRef(source.key).item)

export function useBenchDrag(options: BenchDragOptions) {
  const opts = useRef(options)
  opts.current = options
  const areas = useRef<DragAreas>({ bench: null, shelf: null })
  const press = useRef<Press | null>(null)
  const endedAt = useRef(-Infinity)
  const [ghost, setGhost] = useState<DragGhost | null>(null)
  const [glow, setGlow] = useState<string[] | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)

  const stopPour = useCallback(() => {
    const p = press.current
    if (!p?.pour) return
    clearInterval(p.pour.timer)
    p.pour = null
  }, [])

  /** Pours one unit now and one every POUR_MS while the finger stays over the container. */
  const startPour = useCallback((p: Press, slug: string, key: string) => {
    const container = labRules.parseRef(key)
    const step = () => {
      const { perform, benchRef } = opts.current
      if (perform({ kind: 'add', substance: slug, container }) !== 'applied') {
        if (press.current === p) stopPour()
        return
      }
      p.poured++
      const units = unitsIn(benchRef.current, container, slug)
      setGhost((g) => (g ? { ...g, units } : g))
    }
    p.pour = { timer: setInterval(step, POUR_MS), container: key }
    step()
  }, [stopPour])

  /** The target under the finger changed: highlight it, and start or stop pouring. */
  const setOver = useCallback(
    (p: Press, key: string | null) => {
      p.over = key
      setHighlight(key)
      const { model } = opts.current
      if (p.source.kind !== 'shelf' || !pours(model, p.source) || p.pour?.container === key) return
      stopPour()
      const isContainer = !!key && key !== SHELF && !labRules.isSpot(key) && labRules.hasRole(model, labRules.parseRef(key).item, 'container')
      if (key && isContainer) startPour(p, p.source.slug, key)
    },
    [stopPour, startPour],
  )

  const begin = useCallback((source: DragSource, at: Point) => {
    const { model, benchRef, playing, enabled, onGesture } = opts.current
    if (!playing || !enabled || press.current || !canDrag(model, benchRef.current, source)) return
    const item = itemOfSource(source)
    press.current = { source, item, over: null, pour: null, poured: 0, probe: 0 }
    setGlow(dragTargets(model, benchRef.current, source))
    setGhost({ slug: item, at, units: null })
    onGesture(true, item)
  }, [])

  /** Clears the drag; returns it, with the units it poured. */
  const finish = useCallback((): { p: Press; poured: number } | null => {
    const p = press.current
    if (!p) return null
    stopPour()
    press.current = null
    endedAt.current = Date.now()
    setGhost(null)
    setGlow(null)
    setHighlight(null)
    opts.current.onGesture(false, p.item)
    return { p, poured: p.poured }
  }, [stopPour])

  const startShelf = useCallback((slug: string, at: Point) => begin({ kind: 'shelf', slug }, at), [begin])

  const startBench = useCallback(
    (at: Point) => {
      const bench = areas.current.bench
      if (!inside(bench, at)) return
      opts.current.probe(at.x - bench.x, at.y - bench.y, (key) => {
        if (key && !labRules.isSpot(key)) begin({ kind: 'bench', key }, at)
      })
    },
    [begin],
  )

  const move = useCallback(
    (at: Point) => {
      const p = press.current
      if (!p) return
      setGhost((g) => (g ? { ...g, at } : g))
      const { bench, shelf } = areas.current
      const id = ++p.probe
      if (inside(bench, at)) {
        opts.current.probe(at.x - bench.x, at.y - bench.y, (key) => {
          if (press.current === p && p.probe === id) setOver(p, key)
        })
        return
      }
      setOver(p, inside(shelf, at) ? SHELF : null)
    },
    [setOver],
  )

  const end = useCallback(
    (_at: Point, canceled: boolean) => {
      const done = finish()
      if (!done || canceled) return
      const { model, benchRef, perform, onWarn, onAdded } = opts.current
      const plan = dropPlan(model, benchRef.current, done.p.source, done.p.over, done.poured)
      if (plan.kind === 'warn') onWarn(plan.warning)
      if (plan.kind === 'intents') for (const intent of plan.intents) perform(intent)
      if (plan.kind !== 'add') return
      const added = perform({ kind: 'add', substance: plan.substance, container: plan.container })
      if (added === 'applied' && plan.keepInHand && opts.current.playing) onAdded(plan.substance, plan.container)
    },
    [finish],
  )

  // A drag ends when the bench stops taking moves (a guess card, the finish) or drag is turned off.
  const { playing, enabled } = options
  useEffect(() => {
    if (!playing || !enabled) finish()
  }, [playing, enabled, finish])
  useEffect(() => () => stopPour(), [stopPour])

  const setAreas = useCallback((next: DragAreas) => {
    areas.current = next
  }, [])
  const justEnded = useCallback(() => Date.now() - endedAt.current < PICK_AFTER_DRAG_MS, [])

  return { ghost, glow, highlight, startShelf, startBench, move, end, setAreas, justEnded }
}

export type BenchDrag = ReturnType<typeof useBenchDrag>
