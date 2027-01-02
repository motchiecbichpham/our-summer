// The lab bench, as pure logic (docs/specs/experiment-practice.md): what each action does to the facts, which moves
// are refused with a warning, which facts are errors, which reactions play, which steps are ticked and when the bench
// is done. The error, reaction and done rules also exist on the server (`server/src/lab/check.ts`);
// `labRules.contract.test.ts` checks that both agree. Change both.
import {
  type LabEffect,
  LAB_SPOTS,
  type LabFact,
  type LabGoal,
  type LabItem,
  type LabPlaceTarget,
  type LabReaction,
  type LabRef,
  type LabRole,
  type LabRules,
  type LabSpot,
  type LabUnit,
  type WhatIfChange,
  type WhatIfOutcome,
  type WhatIfWatch,
} from '../../../api/types'

export type AddFact = Extract<LabFact, { action: 'add' }>
type PlaceFact = Extract<LabFact, { action: 'place' }>

export type LabModel = Omit<LabRules, 'items'> & { items: LabItem[] }

// --- Shared rules (keep in step with server/src/lab/check.ts) ---

export type LabErrorKind = 'extra' | 'too_much' | 'too_little' | 'order'
export type LabError = { fact: AddFact; kind: LabErrorKind; missing: string | null }
export type Strength = 'weak' | 'full'
export type ReactionState = { reaction: LabReaction; strength: Strength; tint: string | null }

export const refKey = (ref: LabRef) => `${ref.item}#${ref.instance}`

export function parseRef(key: string): LabRef {
  const [item, instance] = key.split('#') as [string, string | undefined]
  return { item, instance: Number(instance) || 1 }
}

export function labFactKey(fact: LabFact): string {
  if (fact.action === 'place') return `place|${refKey(fact.subject)}`
  if (fact.action === 'add') return `add|${fact.subject.item}|${refKey(fact.target)}`
  return `stir|${refKey(fact.target)}`
}

export const sameRef = (a: LabRef, b: LabRef) => a.item === b.item && a.instance === b.instance

export const addsIn = (bench: LabFact[], container: LabRef): AddFact[] =>
  bench.filter((f): f is AddFact => f.action === 'add' && sameRef(f.target, container))

/** The goal adds into this container (rows for its item that name no instance, or its own), in step order. */
const addRowsFor = (goal: LabGoal[], container: LabRef) =>
  goal.filter(
    (g) => g.action === 'add' && g.target === container.item && (g.instance === null || g.instance === container.instance),
  )

export function benchErrors(bench: LabFact[], rules: Pick<LabRules, 'goal'>): LabError[] {
  const errors: LabError[] = []
  for (const fact of bench) {
    if (fact.action !== 'add') continue
    const rows = addRowsFor(rules.goal, fact.target)
    const row = rows.find((g) => g.subject === fact.subject.item)
    if (!row) {
      errors.push({ fact, kind: 'extra', missing: null })
      continue
    }
    if (row.maxUnits !== null && fact.units > row.maxUnits) {
      errors.push({ fact, kind: 'too_much', missing: null })
      continue
    }
    const inContainer = addsIn(bench, fact.target)
    for (const earlier of rows.filter((g) => g.step < row.step)) {
      const before = inContainer.find((f) => f.subject.item === earlier.subject)
      if (!before || before.seq > fact.seq) {
        errors.push({ fact, kind: 'order', missing: earlier.subject })
        break
      }
      if (before.units < (earlier.minUnits ?? 1)) {
        errors.push({ fact, kind: 'too_little', missing: earlier.subject })
        break
      }
    }
  }
  return errors
}

export function reactionsIn(bench: LabFact[], container: LabRef, rules: Omit<LabRules, 'start'>): ReactionState[] {
  const adds = addsIn(bench, container).sort((a, b) => a.seq - b.seq)
  const units = new Map(adds.map((f) => [f.subject.item, f.units]))
  const wrong = benchErrors(bench, rules).some((e) => sameRef(e.fact.target, container))
  const colours = new Map(rules.items.map((i) => [i.slug, i.colourToken]))
  const tint = adds.map((f) => colours.get(f.subject.item) ?? null).find((c) => c !== null) ?? null
  return rules.reactions
    .filter((r) => r.inputs.length > 0 && r.inputs.every((i) => (units.get(i.item) ?? 0) > 0))
    .map((reaction) => ({
      reaction,
      strength: !wrong && reaction.inputs.every((i) => (units.get(i.item) ?? 0) >= i.minUnits) ? 'full' : 'weak',
      tint: reaction.colourToken ?? tint,
    }))
}

export const filledContainers = (bench: LabFact[]): LabRef[] => {
  const seen = new Map<string, LabRef>()
  for (const f of bench) if (f.action === 'add') seen.set(refKey(f.target), f.target)
  return [...seen.values()]
}

const unitsOk = (row: LabGoal, units: number) =>
  units >= (row.minUnits ?? 1) && (row.maxUnits === null || units <= row.maxUnits)

export function rowMet(bench: LabFact[], row: LabGoal, container: LabRef | null = null): boolean {
  if (row.action === 'place') {
    return bench.some(
      (f) =>
        f.action === 'place' &&
        f.subject.item === row.subject &&
        (row.target === null ? 'spot' in f.target : 'item' in f.target && f.target.item === row.target),
    )
  }
  const inTarget = (ref: LabRef) =>
    ref.item === row.target &&
    (row.instance === null || ref.instance === row.instance) &&
    (!container || sameRef(ref, container))
  if (row.action === 'stir') return bench.some((f) => f.action === 'stir' && inTarget(f.target))
  return bench.some(
    (f) => f.action === 'add' && f.subject.item === row.subject && inTarget(f.target) && unitsOk(row, f.units),
  )
}

/** Every goal row met (the adds of one container all in the same one), with no error. */
export function rowsDone(bench: LabFact[], rules: Pick<LabRules, 'goal'>): boolean {
  if (rules.goal.length === 0) return false
  if (benchErrors(bench, rules).length > 0) return false
  if (!rules.goal.filter((g) => g.action === 'place').every((g) => rowMet(bench, g))) return false
  // The adds and stirs, grouped by container: one group per target item, and one per named instance of it.
  const groups = new Map<string, LabGoal[]>()
  for (const g of rules.goal.filter((row) => row.action !== 'place')) {
    const key = `${g.target}#${g.instance ?? '*'}`
    groups.set(key, [...(groups.get(key) ?? []), g])
  }
  const containers = filledContainers(bench)
  return [...groups.values()].every((rows) =>
    containers.some((c) => c.item === rows[0]?.target && rows.every((g) => rowMet(bench, g, c))),
  )
}

export function isDone(bench: LabFact[], rules: Omit<LabRules, 'start'>): boolean {
  if (!rowsDone(bench, rules)) return false
  const goalReaction = rules.reactions.find((r) => r.isGoal)
  if (!goalReaction) return false
  return filledContainers(bench).some((c) =>
    reactionsIn(bench, c, rules).some((s) => s.reaction === goalReaction && s.strength === 'full'),
  )
}

// --- What if? (docs/specs/lab-learning-loop.md, FR-6; keep in step with server/src/lab/check.ts) ---

/** The lab rules with a What if's change: `remove` takes items and their goal rows away; `swap` replaces an item. */
export function whatIfRules<R extends Omit<LabRules, 'start'>>(rules: R, change: WhatIfChange): R {
  const swapped = new Map(change.swap.map((s) => [s.from, s.to]))
  const gone = new Set([...change.remove, ...swapped.keys()])
  return {
    ...rules,
    items: rules.items.filter((i) => !gone.has(i.slug)),
    goal: rules.goal
      .filter((g) => g.subject === null || !change.remove.includes(g.subject))
      .map((g) => (g.subject !== null && swapped.has(g.subject) ? { ...g, subject: swapped.get(g.subject) ?? g.subject } : g)),
  }
}

/** A What if's result: null until its changed goal rows are all met, then the leading reaction in `watch`. */
export function whatIfOutcome(bench: LabFact[], rules: Omit<LabRules, 'start'>, watch: WhatIfWatch): WhatIfOutcome | null {
  if (!rowsDone(bench, rules)) return null
  const container = filledContainers(bench).find(
    (c) => c.item === watch.item && (watch.instance === null || c.instance === watch.instance),
  )
  const states = container ? reactionsIn(bench, container, rules) : []
  const lead = states.find((s) => s.reaction.isGoal) ?? states[0]
  return lead ? { effect: lead.reaction.effect, colourToken: lead.reaction.colourToken } : { effect: 'none', colourToken: null }
}

// --- Reading the bench ---

export const itemOf = (model: LabModel, slug: string) => model.items.find((i) => i.slug === slug) ?? null

export const hasRole = (model: LabModel, slug: string, role: LabRole) => !!itemOf(model, slug)?.roles.includes(role)

export const initialBench = (model: LabModel, saved: LabFact[] | null): LabFact[] => saved ?? model.start

/** Every instance of every item that can stand on the bench (not the substances), in shelf order. */
export function allRefs(model: LabModel): LabRef[] {
  return model.items.flatMap((i) => Array.from({ length: i.quantity }, (_, n) => ({ item: i.slug, instance: n + 1 })))
}

export const placeOf = (bench: LabFact[], ref: LabRef): LabPlaceTarget | null =>
  bench.find((f): f is PlaceFact => f.action === 'place' && sameRef(f.subject, ref))?.target ?? null

export const isPlaced = (bench: LabFact[], ref: LabRef) => placeOf(bench, ref) !== null

/** What stands on a spot or a surface. */
export function occupantOf(bench: LabFact[], target: LabPlaceTarget): LabRef | null {
  const fact = bench.find(
    (f): f is PlaceFact =>
      f.action === 'place' &&
      ('spot' in target
        ? 'spot' in f.target && f.target.spot === target.spot
        : 'item' in f.target && sameRef(f.target, target)),
  )
  return fact?.subject ?? null
}

export const freeSpots = (bench: LabFact[]): LabSpot[] => LAB_SPOTS.filter((spot) => !occupantOf(bench, { spot }))

/** The instances of an item still on the shelf. */
export const onShelf = (model: LabModel, bench: LabFact[], slug: string): LabRef[] =>
  hasRole(model, slug, 'substance') ? [] : allRefs(model).filter((r) => r.item === slug && !isPlaced(bench, r))

/** The placed items with a role, in shelf order. */
export const placedWith = (model: LabModel, bench: LabFact[], role: LabRole): LabRef[] =>
  allRefs(model).filter((r) => hasRole(model, r.item, role) && isPlaced(bench, r))

export const totalIn = (bench: LabFact[], container: LabRef) =>
  addsIn(bench, container).reduce((sum, f) => sum + f.units, 0)

export type ContentLine = { item: string; units: number; wrong: boolean; error: LabError | null }

/** A container's contents, in the order they went in, with the wrong lines marked. */
export function contentsOf(model: LabModel, bench: LabFact[], container: LabRef): ContentLine[] {
  const errors = benchErrors(bench, model).filter((e) => sameRef(e.fact.target, container))
  return addsIn(bench, container)
    .sort((a, b) => a.seq - b.seq)
    .map((f) => {
      const error = errors.find((e) => e.fact.subject.item === f.subject.item) ?? null
      return { item: f.subject.item, units: f.units, wrong: !!error, error }
    })
}

export const isWrong = (model: LabModel, bench: LabFact[], container: LabRef) =>
  benchErrors(bench, model).some((e) => sameRef(e.fact.target, container))

/** Containers with at least one wrong line: the "problems" in the steps panel. */
export const problemCount = (model: LabModel, bench: LabFact[]) =>
  new Set(benchErrors(bench, model).map((e) => refKey(e.fact.target))).size

/** The reaction to show in a container: the goal one if it plays, else the first that does. */
export function leadReaction(model: LabModel, bench: LabFact[], container: LabRef): ReactionState | null {
  const states = reactionsIn(bench, container, model)
  return states.find((s) => s.reaction.isGoal) ?? states[0] ?? null
}

/** Reactions whose colour is that of a thing (the balloon, the coloured drops), not of the mix. */
const COLOURS_A_THING: readonly LabEffect[] = ['bubbles', 'scatter', 'float', 'inflate', 'swell', 'shine']

/**
 * The colour the mix in a container takes: its leading full reaction's colour, else the first colour substance in it
 * that isn't a solid, or null. A weak reaction doesn't colour the mix, so a titration only turns at its end point.
 */
export function tintOf(model: LabModel, bench: LabFact[], container: LabRef): string | null {
  const full = reactionsIn(bench, container, model).filter((s) => s.strength === 'full')
  const lead = (full.find((s) => s.reaction.isGoal) ?? full[0])?.reaction
  if (lead?.colourToken && !COLOURS_A_THING.includes(lead.effect)) return lead.colourToken
  const colours = new Map(model.items.map((i) => [i.slug, i.form === 'solid' ? null : i.colourToken]))
  return (
    addsIn(bench, container)
      .sort((a, b) => a.seq - b.seq)
      .map((f) => colours.get(f.subject.item) ?? null)
      .find((c) => c !== null) ?? null
  )
}

/**
 * The steps that are ticked: all their rows met, their adds in a container with nothing wrong. A step with no goal
 * rows happens off the bench (an adult soaks the cabbage): it is ticked once every step before it is.
 */
export function tickedSteps(model: LabModel, bench: LabFact[], stepCount = 0): Set<number> {
  const ticked = new Set<number>()
  const last = Math.max(stepCount, ...model.goal.map((g) => g.step))
  const clean = filledContainers(bench).filter((c) => !isWrong(model, bench, c))
  for (let step = 1; step <= last; step++) {
    const rows = model.goal.filter((g) => g.step === step)
    const ok =
      rows.length === 0
        ? Array.from({ length: step - 1 }, (_, i) => i + 1).every((s) => ticked.has(s))
        : rows.every((row) => (row.action === 'place' ? rowMet(bench, row) : clean.some((c) => rowMet(bench, row, c))))
    if (ok) ticked.add(step)
  }
  return ticked
}

// --- Actions ---

export type AddAction = 'scoop' | 'pour' | 'drip' | 'squeeze' | 'drop_in'

/** The substance chooses the add action (the spec's "the substance chooses the add action"). */
export function addActionFor(unit: LabUnit | null): AddAction {
  switch (unit) {
    case 'splash':
      return 'pour'
    case 'drop':
      return 'drip'
    case 'squirt':
      return 'squeeze'
    case 'piece':
      return 'drop_in'
    default:
      return 'scoop'
  }
}

export type LabIntent =
  | { kind: 'place'; item: LabRef; target: LabPlaceTarget }
  | { kind: 'put_back'; item: LabRef }
  | { kind: 'add'; substance: string; container: LabRef }
  | { kind: 'stir'; container: LabRef }
  | { kind: 'empty'; container: LabRef }

export type LabWarning =
  | { code: 'need_measure'; substance: string; measure: string }
  | { code: 'need_surface'; container: string; surface: string }
  | { code: 'full'; container: string }
  | { code: 'not_empty'; container: string }
  | { code: 'has_item_on'; surface: string; item: string }
  | { code: 'taken'; target: string }
  | { code: 'only_containers'; item: string; surface: string }
  | { code: 'surface_on_table'; surface: string }
  | { code: 'need_stirrer'; container: string }
  | { code: 'container_on_shelf'; container: string }

export type Outcome =
  | {
      kind: 'applied'
      bench: LabFact[]
      /** The error this action made (an add that doesn't fit the goal), or null. */
      error: LabError | null
      /** The action cleared every error in its container ("Fixed!"). */
      fixed: boolean
    }
  | { kind: 'warning'; warning: LabWarning; flash: string[] }
  | { kind: 'ignored' }

const nextSeq = (bench: LabFact[]) =>
  bench.reduce((max, f) => (f.action === 'place' ? max : Math.max(max, f.seq)), 0) + 1

const warn = (warning: LabWarning, ...flash: string[]): Outcome => ({ kind: 'warning', warning, flash })

const without = (bench: LabFact[], drop: (f: LabFact) => boolean) => bench.filter((f) => !drop(f))

/** The surface a container must stand on before anything goes in (from the goal), or null. */
export function surfaceFor(model: LabModel, container: string): string | null {
  return (
    model.goal.find((g) => g.action === 'place' && g.subject === container && g.target !== null && hasRole(model, g.target, 'surface'))
      ?.target ?? null
  )
}

function applied(model: LabModel, before: LabFact[], bench: LabFact[], container: LabRef | null, subject: string | null): Outcome {
  const had = new Set(benchErrors(before, model).map((e) => labFactKey(e.fact)))
  const fresh = benchErrors(bench, model).filter((e) => !had.has(labFactKey(e.fact)))
  const error = fresh.find((e) => e.fact.subject.item === subject) ?? fresh[0] ?? null
  const fixed = !!container && isWrong(model, before, container) && !isWrong(model, bench, container)
  return { kind: 'applied', bench, error, fixed }
}

export function apply(model: LabModel, bench: LabFact[], intent: LabIntent): Outcome {
  switch (intent.kind) {
    case 'place': {
      const { item, target } = intent
      if (!itemOf(model, item.item) || hasRole(model, item.item, 'substance')) return { kind: 'ignored' }
      const current = placeOf(bench, item)
      if (current && JSON.stringify(current) === JSON.stringify(target)) return { kind: 'ignored' }
      if ('item' in target) {
        if (sameRef(target, item)) return { kind: 'ignored' }
        if (!hasRole(model, target.item, 'surface')) return { kind: 'ignored' }
        if (!hasRole(model, item.item, 'container')) return warn({ code: 'only_containers', item: item.item, surface: target.item }, refKey(target))
        if (!isPlaced(bench, target)) return warn({ code: 'surface_on_table', surface: target.item }, refKey(target))
      }
      const occupant = occupantOf(bench, target)
      if (occupant && !sameRef(occupant, item)) {
        return warn({ code: 'taken', target: 'spot' in target ? 'table' : target.item }, 'spot' in target ? target.spot : refKey(target))
      }
      const next: LabFact[] = [...without(bench, (f) => f.action === 'place' && sameRef(f.subject, item)), { action: 'place', subject: item, target }]
      return applied(model, bench, next, null, null)
    }
    case 'put_back': {
      const { item } = intent
      if (!isPlaced(bench, item)) return { kind: 'ignored' }
      if (hasRole(model, item.item, 'container') && totalIn(bench, item) > 0) {
        return warn({ code: 'not_empty', container: item.item }, refKey(item))
      }
      const on = occupantOf(bench, item)
      if (on) return warn({ code: 'has_item_on', surface: item.item, item: on.item }, refKey(item), refKey(on))
      return applied(model, bench, without(bench, (f) => f.action === 'place' && sameRef(f.subject, item)), null, null)
    }
    case 'add': {
      const { substance, container } = intent
      const item = itemOf(model, substance)
      const box = itemOf(model, container.item)
      if (!item || !box || !item.roles.includes('substance') || !box.roles.includes('container')) return { kind: 'ignored' }
      if (!isPlaced(bench, container)) return warn({ code: 'container_on_shelf', container: container.item }, refKey(container))
      if (item.measure && placedWith(model, bench, 'measure').every((r) => r.item !== item.measure)) {
        return warn({ code: 'need_measure', substance, measure: item.measure }, substance, item.measure)
      }
      const surface = surfaceFor(model, container.item)
      if (surface) {
        const on = placeOf(bench, container)
        if (!on || !('item' in on) || on.item !== surface) {
          return warn({ code: 'need_surface', container: container.item, surface }, refKey(container), surface)
        }
      }
      if (totalIn(bench, container) + 1 > (box.capacity ?? 0)) return warn({ code: 'full', container: container.item }, refKey(container))
      const existing = addsIn(bench, container).find((f) => f.subject.item === substance)
      const row = addRowsFor(model.goal, container).find((g) => g.subject === substance)
      let fact: AddFact
      if (existing) {
        // Still under the goal minimum: this add is the one that counts for the order (see LabFact in the types).
        const stillShort = !!row && existing.units < (row.minUnits ?? 1)
        fact = { ...existing, units: existing.units + 1, seq: stillShort ? nextSeq(bench) : existing.seq }
      } else {
        fact = { action: 'add', subject: { item: substance }, target: container, units: 1, seq: nextSeq(bench) }
      }
      const next = existing ? bench.map((f) => (f === existing ? fact : f)) : [...bench, fact]
      return applied(model, bench, next, container, substance)
    }
    case 'stir': {
      const { container } = intent
      if (!hasRole(model, container.item, 'container')) return { kind: 'ignored' }
      if (!isPlaced(bench, container)) return warn({ code: 'container_on_shelf', container: container.item }, refKey(container))
      if (placedWith(model, bench, 'stirrer').length === 0) return warn({ code: 'need_stirrer', container: container.item }, refKey(container))
      if (bench.some((f) => f.action === 'stir' && sameRef(f.target, container))) return applied(model, bench, bench, container, null)
      return applied(model, bench, [...bench, { action: 'stir', target: container, seq: nextSeq(bench) }], container, null)
    }
    case 'empty': {
      const { container } = intent
      const next = without(bench, (f) => (f.action === 'add' || f.action === 'stir') && sameRef(f.target, container))
      if (next.length === bench.length) return { kind: 'ignored' }
      return applied(model, bench, next, container, null)
    }
  }
}

// --- What can be done with an item now (the action menu) ---

export type MenuAction = 'place' | 'put_back' | 'add' | 'stir' | 'empty' | 'look'

export type MenuOption = { id: MenuAction; pick: boolean }

export function menuOptions(model: LabModel, bench: LabFact[], ref: LabRef, canLook: boolean): MenuOption[] {
  const item = itemOf(model, ref.item)
  if (!item) return []
  if (item.roles.includes('substance')) return [{ id: 'add', pick: true }]
  const placed = isPlaced(bench, ref)
  const options: MenuOption[] = [{ id: 'place', pick: true }]
  if (placed) options.push({ id: 'put_back', pick: false })
  if (placed && item.roles.includes('container')) {
    options.push({ id: 'stir', pick: false })
    if (totalIn(bench, ref) > 0) options.push({ id: 'empty', pick: false })
    if (canLook) options.push({ id: 'look', pick: false })
  }
  return options
}

export type PickTarget = { key: string; target: LabPlaceTarget | LabRef }

/** Where an item can go: free table spots, and for a container, the placed surfaces. Containers for a substance. */
export function pickTargets(model: LabModel, bench: LabFact[], ref: LabRef, action: 'place' | 'add'): PickTarget[] {
  if (action === 'add') {
    return placedWith(model, bench, 'container').map((c) => ({ key: refKey(c), target: c }))
  }
  const spots = freeSpots(bench).map((spot): PickTarget => ({ key: spot, target: { spot } }))
  if (!hasRole(model, ref.item, 'container')) return spots
  const surfaces = placedWith(model, bench, 'surface')
    .filter((s) => !sameRef(s, ref) && !occupantOf(bench, s))
    .map((s): PickTarget => ({ key: refKey(s), target: s }))
  return [...surfaces, ...spots]
}

export const isSpot = (key: string): key is LabSpot => (LAB_SPOTS as readonly string[]).includes(key)

export const toPlaceTarget = (key: string): LabPlaceTarget => (isSpot(key) ? { spot: key } : parseRef(key))
