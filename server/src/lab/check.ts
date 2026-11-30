// The lab bench rules the server needs: which facts are errors, which reactions play, and when the bench is done.
// The same rules exist on the client in `client/src/components/lab/practice/labBench.ts`, which also has the
// interface rules (warnings, messages, step ticks). `labRules.contract.test.ts` checks the two agree.
import {
  LAB_SPOTS,
  type LabFact,
  type LabGoal,
  type LabReaction,
  type LabRef,
  type LabRuleItem,
  type LabRules,
} from '../types/labPractice.js'
import { type WhatIfChange, type WhatIfOutcome, type WhatIfWatch } from '../types/learning.js'

type AddFact = Extract<LabFact, { action: 'add' }>

export type LabErrorKind = 'extra' | 'too_much' | 'too_little' | 'order'

/** A wrong add, and for `order` and `too_little` the earlier substance that should have gone in first. */
export type LabError = { fact: AddFact; kind: LabErrorKind; missing: string | null }

export type Strength = 'weak' | 'full'

export type ReactionState = { reaction: LabReaction; strength: Strength; tint: string | null }

export const refKey = (ref: LabRef) => `${ref.item}#${ref.instance}`

/** A fact's identity: one place per item, one add per substance and container, one stir per container. */
export function labFactKey(fact: LabFact): string {
  if (fact.action === 'place') return `place|${refKey(fact.subject)}`
  if (fact.action === 'add') return `add|${fact.subject.item}|${refKey(fact.target)}`
  return `stir|${refKey(fact.target)}`
}

const sameRef = (a: LabRef, b: LabRef) => a.item === b.item && a.instance === b.instance

const addsIn = (bench: LabFact[], container: LabRef): AddFact[] =>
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

export const errorFacts = (bench: LabFact[], rules: Pick<LabRules, 'goal'>): LabFact[] =>
  benchErrors(bench, rules).map((e) => e.fact)

/** The reactions that play in a container: all inputs present. Weak when an input is short or the mix is wrong. */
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

/** Every container on the bench that holds something. */
export const filledContainers = (bench: LabFact[]): LabRef[] => {
  const seen = new Map<string, LabRef>()
  for (const f of bench) if (f.action === 'add') seen.set(refKey(f.target), f.target)
  return [...seen.values()]
}

const unitsOk = (row: LabGoal, units: number) =>
  units >= (row.minUnits ?? 1) && (row.maxUnits === null || units <= row.maxUnits)

/** A goal row is met somewhere on the bench (for adds and stirs: in this container, if one is given). */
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

/** Done: every goal row met, no error, and the goal reaction plays at full strength. */
export function isDone(bench: LabFact[], rules: Omit<LabRules, 'start'>): boolean {
  if (!rowsDone(bench, rules)) return false
  const goalReaction = rules.reactions.find((r) => r.isGoal)
  if (!goalReaction) return false
  return filledContainers(bench).some((c) =>
    reactionsIn(bench, c, rules).some((s) => s.reaction === goalReaction && s.strength === 'full'),
  )
}

// --- What if? (docs/specs/lab-learning-loop.md, FR-6) ---

/**
 * The lab rules with one change: `remove` takes items off the shelf with their goal rows; `swap` puts another shelf
 * item in an item's goal rows (and takes the first off the shelf). The reactions stay: they decide what happens.
 */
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

/**
 * Why a bench can't be saved, or null. A client only builds benches the interface allows, so any of these means a
 * bad request: unknown items or instances, a substance put down, an add into something that isn't a container,
 * more in a container than it holds, or the same fact twice.
 */
export function benchProblem(bench: LabFact[], rules: Pick<LabRules, 'items'>): string | null {
  const items = new Map(rules.items.map((i) => [i.slug, i]))
  const known = (ref: LabRef) => {
    const item = items.get(ref.item)
    return !!item && Number.isInteger(ref.instance) && ref.instance >= 1 && ref.instance <= item.quantity
  }
  const has = (slug: string, role: LabRuleItem['roles'][number]) => !!items.get(slug)?.roles.includes(role)
  const keys = new Set<string>()
  const spots = new Set<string>()
  const filled = new Map<string, number>()
  for (const fact of bench) {
    const key = labFactKey(fact)
    if (keys.has(key)) return `The same fact twice: ${key}`
    keys.add(key)
    if (fact.action === 'place') {
      if (!known(fact.subject)) return `Unknown item: ${fact.subject.item}`
      if (has(fact.subject.item, 'substance')) return `A substance can't be put down: ${fact.subject.item}`
      if ('spot' in fact.target) {
        if (!(LAB_SPOTS as readonly string[]).includes(fact.target.spot)) return `Unknown spot: ${fact.target.spot}`
        if (spots.has(fact.target.spot)) return `Two items on ${fact.target.spot}`
        spots.add(fact.target.spot)
      } else {
        if (!known(fact.target)) return `Unknown item: ${fact.target.item}`
        if (!has(fact.target.item, 'surface')) return `Not a surface: ${fact.target.item}`
        if (sameRef(fact.target, fact.subject)) return `An item can't stand on itself: ${fact.target.item}`
      }
      continue
    }
    if (!known(fact.target)) return `Unknown item: ${fact.target.item}`
    if (!has(fact.target.item, 'container')) return `Not a container: ${fact.target.item}`
    if (fact.action === 'add') {
      if (!items.has(fact.subject.item)) return `Unknown item: ${fact.subject.item}`
      if (!has(fact.subject.item, 'substance')) return `Not a substance: ${fact.subject.item}`
      const total = (filled.get(refKey(fact.target)) ?? 0) + fact.units
      if (total > (items.get(fact.target.item)?.capacity ?? 0)) return `More than ${fact.target.item} holds`
      filled.set(refKey(fact.target), total)
    }
  }
  return null
}
