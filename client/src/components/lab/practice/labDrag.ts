// The lab's drag rules (docs/superpowers/specs/2026-12-15-mobile-lab-drag-design.md): what may be dragged, what
// glows while it is, whether it pours, and what letting go does. Pure, so the web's LabPractice and the mobile lab
// share them (see mobile/src/shared/index.ts).
import { type LabFact, type LabRef } from '../../../api/types'
import {
  hasRole,
  isPlaced,
  isSpot,
  itemOf,
  onShelf,
  parseRef,
  pickTargets,
  placedWith,
  placeOf,
  refKey,
  sameRef,
  toPlaceTarget,
  type LabIntent,
  type LabModel,
} from './labBench'
import { freeSpotNear } from './labPracticeRules'

/** The drop target key of the shelf. */
export const SHELF = 'shelf'
/** A liquid held over a container pours one unit this often. */
export const POUR_MS = 600

export type DragSource = { kind: 'shelf'; slug: string } | { kind: 'bench'; key: string }

export type DropPlan =
  | { kind: 'none' }
  | { kind: 'warn'; warning: 'into_container' }
  | { kind: 'add'; substance: string; container: LabRef; keepInHand: boolean }
  | { kind: 'intents'; intents: LabIntent[] }

const isShelfSubstance = (model: LabModel, source: DragSource): source is { kind: 'shelf'; slug: string } =>
  source.kind === 'shelf' && hasRole(model, source.slug, 'substance')

/** The item a non-substance drag moves: the next one on the shelf, or the one on the bench. */
const movedRef = (model: LabModel, bench: LabFact[], source: DragSource): LabRef | null =>
  source.kind === 'shelf' ? (onShelf(model, bench, source.slug)[0] ?? null) : parseRef(source.key)

/** A substance can always be dragged; an item from the shelf only while one is left there. */
export function canDrag(model: LabModel, bench: LabFact[], source: DragSource): boolean {
  return isShelfSubstance(model, source) || movedRef(model, bench, source) !== null
}

/** Whether this drag pours: a liquid from the shelf. */
export function pours(model: LabModel, source: DragSource): boolean {
  return source.kind === 'shelf' && itemOf(model, source.slug)?.unit === 'splash'
}

/** The keys that glow while dragging: where the dragged thing can go. */
export function dragTargets(model: LabModel, bench: LabFact[], source: DragSource): string[] {
  if (isShelfSubstance(model, source)) return placedWith(model, bench, 'container').map(refKey)
  const ref = movedRef(model, bench, source)
  if (!ref) return []
  const keys = pickTargets(model, bench, ref, 'place').map((x) => x.key)
  if (hasRole(model, ref.item, 'stirrer')) keys.push(...placedWith(model, bench, 'container').map(refKey))
  if (source.kind === 'bench') keys.push(SHELF)
  return keys
}

const NONE: DropPlan = { kind: 'none' }
const intents = (...list: LabIntent[]): DropPlan => ({ kind: 'intents', intents: list })

function substanceDrop(model: LabModel, slug: string, over: string, poured: number): DropPlan {
  if (over === SHELF) return NONE
  if (isSpot(over) || !hasRole(model, parseRef(over).item, 'container')) return { kind: 'warn', warning: 'into_container' }
  const poursIt = itemOf(model, slug)?.unit === 'splash'
  if (poursIt && poured > 0) return NONE
  return { kind: 'add', substance: slug, container: parseRef(over), keepInHand: !poursIt }
}

/** What letting go over `over` does. `poured` counts the units a liquid already poured during this drag. */
export function dropPlan(model: LabModel, bench: LabFact[], source: DragSource, over: string | null, poured: number): DropPlan {
  if (!over) return NONE
  if (isShelfSubstance(model, source)) return substanceDrop(model, source.slug, over, poured)
  const ref = movedRef(model, bench, source)
  if (!ref) return NONE
  if (over === SHELF) return source.kind === 'bench' ? intents({ kind: 'put_back', item: ref }) : NONE
  if (!isSpot(over)) {
    const target = parseRef(over)
    if (sameRef(target, ref)) return NONE
    if (hasRole(model, target.item, 'container') && hasRole(model, ref.item, 'stirrer')) {
      const stir: LabIntent = { kind: 'stir', container: target }
      return isPlaced(bench, ref) ? intents(stir) : intents({ kind: 'place', item: ref, target: { spot: freeSpotNear(bench) } }, stir)
    }
    // Letting go on something that stands on a surface means onto that surface.
    const on = placeOf(bench, target)
    if (!hasRole(model, target.item, 'surface') && on && 'item' in on) return intents({ kind: 'place', item: ref, target: on })
  }
  return intents({ kind: 'place', item: ref, target: toPlaceTarget(over) })
}
