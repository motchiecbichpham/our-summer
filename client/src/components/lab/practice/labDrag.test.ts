import { describe, expect, it } from 'vitest'
import { type LabFact, type LabItem } from '../../../api/types'
import { SET_UP, VOLCANO_RULES } from '../../../../../server/src/lab/fixtures'
import { type LabModel } from './labBench'
import { canDrag, dragTargets, dropPlan, pours, SHELF } from './labDrag'

const model: LabModel = {
  ...VOLCANO_RULES,
  items: VOLCANO_RULES.items.map(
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
}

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
