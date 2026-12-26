import { describe, expect, it } from 'vitest'
import { type LabFact, type LabItem, type LabRules } from '../../../api/types'
import { LABS, SET_UP, VOLCANO_RULES } from '../../../../../server/src/lab/fixtures'
import { apply, hasRole, isDone, refKey, type LabModel } from './labBench'
import { canDrag, dragTargets, dropPlan, pours, SHELF, type DragSource } from './labDrag'

const modelOf = (rules: LabRules): LabModel => ({
  ...rules,
  items: rules.items.map(
    (i): LabItem => ({
      ...i,
      name: i.slug,
      kind: i.roles.includes('substance') ? 'ingredient' : 'equipment',
      hubDevice: i.slug,
      description: '…',
      startsOn: 'shelf',
      form: null,
      unit: i.slug === 'vinegar' ? 'splash' : null,
      measure: null,
    }),
  ),
})
const model = modelOf(VOLCANO_RULES)

const bottle = { item: 'bottle-or-cup', instance: 1 }
const tray = { item: 'tray', instance: 1 }
const spoon = { item: 'tablespoon', instance: 1 }
/** The tray and the bottle on it, the spoon still on the shelf. */
const NO_SPOON: LabFact[] = SET_UP.slice(0, 2)

describe('drag rules', () => {
  it('glows the placed containers for a substance from the shelf', () => {
    expect(dragTargets(model, SET_UP, { kind: 'shelf', slug: 'baking-soda' })).toEqual(['bottle-or-cup#1'])
  })

  it('lets a bench item go back to the shelf', () => {
    expect(dragTargets(model, SET_UP, { kind: 'bench', key: 'tablespoon#1' })).toContain(SHELF)
  })

  it('glows the containers for a stirrer', () => {
    expect(dragTargets(model, SET_UP, { kind: 'bench', key: 'tablespoon#1' })).toContain('bottle-or-cup#1')
  })

  it('drags a substance always, and an item only while one is left on the shelf', () => {
    expect(canDrag(model, SET_UP, { kind: 'shelf', slug: 'baking-soda' })).toBe(true)
    expect(canDrag(model, SET_UP, { kind: 'shelf', slug: 'tray' })).toBe(false)
    expect(canDrag(model, NO_SPOON, { kind: 'shelf', slug: 'tablespoon' })).toBe(true)
    expect(canDrag(model, SET_UP, { kind: 'bench', key: 'tray#1' })).toBe(true)
  })

  it('pours only a splash substance from the shelf', () => {
    expect(pours(model, { kind: 'shelf', slug: 'vinegar' })).toBe(true)
    expect(pours(model, { kind: 'shelf', slug: 'baking-soda' })).toBe(false)
    expect(pours(model, { kind: 'bench', key: 'bottle-or-cup#1' })).toBe(false)
  })
})

describe('dropPlan', () => {
  const shelf = (slug: string) => ({ kind: 'shelf' as const, slug })
  const onBench = (key: string) => ({ kind: 'bench' as const, key })

  it('does nothing when let go over nothing', () => {
    expect(dropPlan(model, SET_UP, shelf('baking-soda'), null, 0)).toEqual({ kind: 'none' })
  })

  it('warns when a substance is let go on a spot or a non-container', () => {
    expect(dropPlan(model, SET_UP, shelf('baking-soda'), 'table-left', 0)).toEqual({ kind: 'warn', warning: 'into_container' })
    expect(dropPlan(model, SET_UP, shelf('baking-soda'), 'tray#1', 0)).toEqual({ kind: 'warn', warning: 'into_container' })
  })

  it('does nothing when a substance is let go on the shelf', () => {
    expect(dropPlan(model, SET_UP, shelf('baking-soda'), SHELF, 0)).toEqual({ kind: 'none' })
  })

  it('adds a substance to a container and keeps it in hand', () => {
    expect(dropPlan(model, SET_UP, shelf('baking-soda'), 'bottle-or-cup#1', 0)).toEqual({
      kind: 'add',
      substance: 'baking-soda',
      container: bottle,
      keepInHand: true,
    })
  })

  it('adds a poured liquid once on release, without keeping it in hand', () => {
    expect(dropPlan(model, SET_UP, shelf('vinegar'), 'bottle-or-cup#1', 0)).toEqual({
      kind: 'add',
      substance: 'vinegar',
      container: bottle,
      keepInHand: false,
    })
  })

  it('adds nothing more on release when the liquid already poured', () => {
    expect(dropPlan(model, SET_UP, shelf('vinegar'), 'bottle-or-cup#1', 2)).toEqual({ kind: 'none' })
  })

  it('puts a bench item back when let go on the shelf', () => {
    expect(dropPlan(model, SET_UP, onBench('tablespoon#1'), SHELF, 0)).toEqual({ kind: 'intents', intents: [{ kind: 'put_back', item: spoon }] })
  })

  it('does nothing when a shelf item is let go on the shelf, or an item on itself', () => {
    expect(dropPlan(model, NO_SPOON, shelf('tablespoon'), SHELF, 0)).toEqual({ kind: 'none' })
    expect(dropPlan(model, SET_UP, onBench('tray#1'), 'tray#1', 0)).toEqual({ kind: 'none' })
  })

  it('places an unplaced stirrer near, then stirs', () => {
    expect(dropPlan(model, NO_SPOON, shelf('tablespoon'), 'bottle-or-cup#1', 0)).toEqual({
      kind: 'intents',
      intents: [
        { kind: 'place', item: spoon, target: { spot: 'table-right' } },
        { kind: 'stir', container: bottle },
      ],
    })
  })

  it('stirs with a placed stirrer', () => {
    expect(dropPlan(model, SET_UP, onBench('tablespoon#1'), 'bottle-or-cup#1', 0)).toEqual({
      kind: 'intents',
      intents: [{ kind: 'stir', container: bottle }],
    })
  })

  it('places onto a surface or a spot', () => {
    expect(dropPlan(model, SET_UP, onBench('tablespoon#1'), 'tray#1', 0)).toEqual({
      kind: 'intents',
      intents: [{ kind: 'place', item: spoon, target: tray }],
    })
    expect(dropPlan(model, SET_UP, onBench('tablespoon#1'), 'table-left', 0)).toEqual({
      kind: 'intents',
      intents: [{ kind: 'place', item: spoon, target: { spot: 'table-left' } }],
    })
  })
})

// docs/specs/mobile-lab-landscape.md, BR-7: on a phone with 3D, dragging is the only way to do an experiment.
describe('every seeded experiment, by dragging alone', () => {
  it.each(LABS)('finishes $slug', ({ rules, benches }) => {
    const lab = modelOf(rules)
    const goal = benches.find((b) => b.done)?.bench ?? []
    let bench: LabFact[] = []
    const drag = (source: DragSource, over: string) => {
      expect(canDrag(lab, bench, source)).toBe(true)
      const plan = dropPlan(lab, bench, source, over, 0)
      const moves =
        plan.kind === 'add' ? [{ kind: 'add' as const, substance: plan.substance, container: plan.container }] : plan.kind === 'intents' ? plan.intents : []
      expect(moves.length).toBeGreaterThan(0)
      for (const move of moves) {
        const result = apply(lab, bench, move)
        if (result.kind !== 'applied') throw new Error(`${move.kind} was ${result.kind}`)
        bench = result.bench
      }
    }

    for (const fact of goal) {
      if (fact.action === 'place') {
        const over = 'spot' in fact.target ? fact.target.spot : refKey(fact.target)
        drag({ kind: 'shelf', slug: fact.subject.item }, over)
      } else if (fact.action === 'add') {
        for (let i = 0; i < fact.units; i++) drag({ kind: 'shelf', slug: fact.subject.item }, refKey(fact.target))
      } else {
        const stirrer = bench.find((f) => f.action === 'place' && hasRole(lab, f.subject.item, 'stirrer'))
        if (stirrer?.action !== 'place') throw new Error('no stirrer on the bench')
        drag({ kind: 'bench', key: refKey(stirrer.subject) }, refKey(fact.target))
      }
    }

    expect(isDone(bench, rules)).toBe(true)
  })
})
