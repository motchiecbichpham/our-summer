import { describe, expect, it } from 'vitest'
import { type LabFact, type LabItem } from '../../../api/types'
import { VOLCANO_RULES } from '../../../../../server/src/lab/fixtures'
import {
  addActionFor,
  apply,
  contentsOf,
  isDone,
  leadReaction,
  menuOptions,
  pickTargets,
  problemCount,
  tickedSteps,
  tintOf,
  type LabIntent,
  type LabModel,
  type Outcome,
} from './labBench'

const UNITS: Record<string, Pick<LabItem, 'form' | 'unit' | 'measure'>> = {
  'baking-soda': { form: 'powder', unit: 'tbsp', measure: 'tablespoon' },
  salt: { form: 'powder', unit: 'tbsp', measure: 'tablespoon' },
  vinegar: { form: 'liquid', unit: 'splash', measure: null },
  'food-colouring': { form: 'liquid', unit: 'drop', measure: null },
  'dish-soap': { form: 'gel', unit: 'squirt', measure: null },
}

const model: LabModel = {
  ...VOLCANO_RULES,
  items: VOLCANO_RULES.items.map((i) => ({
    ...i,
    name: i.slug,
    kind: i.roles.includes('substance') ? 'ingredient' : 'equipment',
    hubDevice: i.slug,
    description: '…',
    startsOn: 'shelf',
    ...(UNITS[i.slug] ?? { form: null, unit: null, measure: null }),
  })),
}

const bottle = { item: 'bottle-or-cup', instance: 1 }
const tray = { item: 'tray', instance: 1 }
const spoon = { item: 'tablespoon', instance: 1 }

/** Applies intents in order; each must be applied. Returns the bench and the last outcome. */
function run(intents: LabIntent[], bench: LabFact[] = []): { bench: LabFact[]; last: Outcome | null } {
  let last: Outcome | null = null
  for (const intent of intents) {
    last = apply(model, bench, intent)
    if (last.kind !== 'applied') throw new Error(`Not applied: ${JSON.stringify(intent)} → ${JSON.stringify(last)}`)
    bench = last.bench
  }
  return { bench, last }
}

const setUp: LabIntent[] = [
  { kind: 'place', item: tray, target: { spot: 'table-centre' } },
  { kind: 'place', item: bottle, target: tray },
  { kind: 'place', item: spoon, target: { spot: 'table-right' } },
]
const add = (substance: string, n = 1): LabIntent[] =>
  Array.from({ length: n }, () => ({ kind: 'add', substance, container: bottle }))

describe('labBench actions', () => {
  it('picks the add action from the unit', () => {
    expect(['tbsp', 'tsp', 'drop', 'squirt', 'splash', 'piece', null].map((u) => addActionFor(u as never))).toEqual([
      'scoop', 'scoop', 'drip', 'squeeze', 'pour', 'drop_in', 'scoop',
    ])
  })

  it('refuses a powder without its measure on the table, and an add before the bottle is on the tray', () => {
    const noSpoon = run(setUp.slice(0, 2)).bench
    expect(apply(model, noSpoon, add('baking-soda')[0]!)).toMatchObject({
      kind: 'warning',
      warning: { code: 'need_measure', measure: 'tablespoon' },
    })
    const loose = run([{ kind: 'place', item: bottle, target: { spot: 'table-left' } }, setUp[2]!]).bench
    expect(apply(model, loose, add('vinegar')[0]!)).toMatchObject({
      kind: 'warning',
      warning: { code: 'need_surface', surface: 'tray' },
    })
    expect(apply(model, [], add('vinegar')[0]!)).toMatchObject({ warning: { code: 'container_on_shelf' } })
  })

  it('adds one unit per action, and keeps the total in one fact', () => {
    const { bench } = run([...setUp, ...add('baking-soda', 2)])
    expect(contentsOf(model, bench, bottle)).toEqual([{ item: 'baking-soda', units: 2, wrong: false, error: null }])
    expect(tickedSteps(model, bench)).toEqual(new Set([1]))
  })

  it('makes salt an error, and Empty and rinse fixes it', () => {
    const salty = run([...setUp, ...add('salt')])
    expect(salty.last).toMatchObject({ kind: 'applied', error: { kind: 'extra' } })
    expect(contentsOf(model, salty.bench, bottle)[0]?.wrong).toBe(true)
    expect(problemCount(model, salty.bench)).toBe(1)
    const rinsed = apply(model, salty.bench, { kind: 'empty', container: bottle })
    expect(rinsed).toMatchObject({ kind: 'applied', fixed: true, error: null })
    expect(rinsed.kind === 'applied' && contentsOf(model, rinsed.bench, bottle)).toEqual([])
  })

  it('makes vinegar before the soap and colour an order error, with a weak reaction, and step 3 unticked', () => {
    const { bench, last } = run([...setUp, ...add('baking-soda', 2), ...add('vinegar', 3)])
    expect(last).toMatchObject({ kind: 'applied' })
    expect(contentsOf(model, bench, bottle)[1]).toMatchObject({ item: 'vinegar', wrong: true, error: { kind: 'order', missing: 'food-colouring' } })
    expect(leadReaction(model, bench, bottle)).toMatchObject({ reaction: { effect: 'bubbles' }, strength: 'weak' })
    expect(tickedSteps(model, bench).has(3)).toBe(false)
  })

  it('counts too little baking soda only once a later step starts, and topping up afterwards stays wrong', () => {
    const one = run([...setUp, ...add('baking-soda')])
    expect(one.last).toMatchObject({ error: null })
    expect(tickedSteps(model, one.bench).has(1)).toBe(false)
    const colour = run(add('food-colouring'), one.bench)
    expect(colour.last).toMatchObject({ error: { kind: 'too_little', missing: 'baking-soda' } })
    const topped = run(add('baking-soda'), colour.bench)
    expect(contentsOf(model, topped.bench, bottle).find((l) => l.item === 'food-colouring')?.wrong).toBe(true)
  })

  it('does the whole volcano: full foam, tinted, and done', () => {
    const { bench } = run([...setUp, ...add('baking-soda', 2), ...add('dish-soap'), ...add('food-colouring', 3), ...add('vinegar', 4)])
    expect(leadReaction(model, bench, bottle)).toMatchObject({ reaction: { effect: 'foam' }, strength: 'full', tint: '--color-3d-lava' })
    expect(tickedSteps(model, bench)).toEqual(new Set([1, 2, 3]))
    expect(isDone(bench, model)).toBe(true)
  })

  it('makes too much soap an error', () => {
    const { last } = run([...setUp, ...add('baking-soda', 2), ...add('dish-soap', 3)])
    expect(last).toMatchObject({ error: { kind: 'too_much' } })
  })

  it('refuses a full bottle, putting back a full bottle or a tray with the bottle on it, and a taken spot', () => {
    const full = run([...setUp, ...add('vinegar', 20)]).bench
    expect(apply(model, full, add('vinegar')[0]!)).toMatchObject({ warning: { code: 'full' } })
    expect(apply(model, full, { kind: 'put_back', item: bottle })).toMatchObject({ warning: { code: 'not_empty' } })
    expect(apply(model, full, { kind: 'put_back', item: tray })).toMatchObject({ warning: { code: 'has_item_on', item: 'bottle-or-cup' } })
    expect(apply(model, full, { kind: 'place', item: spoon, target: { spot: 'table-centre' } })).toMatchObject({
      warning: { code: 'taken' },
    })
    expect(apply(model, full, { kind: 'place', item: spoon, target: tray })).toMatchObject({ warning: { code: 'only_containers' } })
  })

  it('puts an empty bottle back on the shelf', () => {
    const { bench } = run([...setUp, { kind: 'put_back', item: bottle }])
    expect(bench.some((f) => f.action === 'place' && f.subject.item === 'bottle-or-cup')).toBe(false)
  })

  it('needs a stirrer on the table to stir, and stirring twice changes nothing', () => {
    const noSpoon = run(setUp.slice(0, 2)).bench
    expect(apply(model, noSpoon, { kind: 'stir', container: bottle })).toMatchObject({ warning: { code: 'need_stirrer' } })
    const once = run([...setUp, { kind: 'stir', container: bottle }])
    const twice = run([{ kind: 'stir', container: bottle }], once.bench)
    expect(twice.bench).toEqual(once.bench)
  })

  it('lists the actions and targets the menu offers', () => {
    const { bench } = run([...setUp, ...add('vinegar')])
    expect(menuOptions(model, bench, { item: 'vinegar', instance: 1 }, true).map((o) => o.id)).toEqual(['add'])
    expect(menuOptions(model, bench, bottle, true).map((o) => o.id)).toEqual(['place', 'put_back', 'stir', 'empty', 'look'])
    expect(menuOptions(model, [], bottle, true).map((o) => o.id)).toEqual(['place'])
    expect(pickTargets(model, bench, { item: 'vinegar', instance: 1 }, 'add').map((t) => t.key)).toEqual(['bottle-or-cup#1'])
    expect(pickTargets(model, run(setUp.slice(0, 1)).bench, bottle, 'place').map((t) => t.key)).toEqual([
      'tray#1', 'table-left', 'table-right', 'table-back-left', 'table-back-right',
    ])
  })
})

describe('tintOf', () => {
  const titration: LabModel = {
    ...model,
    items: model.items.map((i) => ({ ...i, colourToken: null })),
    reactions: [{ effect: 'colour', isGoal: true, colourToken: '--color-3d-acid', inputs: [{ item: 'baking-soda', minUnits: 2 }, { item: 'vinegar', minUnits: 5 }] }],
  }
  const benchWith = (vinegar: number): LabFact[] => [
    { action: 'add', subject: { item: 'baking-soda' }, target: bottle, units: 2, seq: 1 },
    { action: 'add', subject: { item: 'food-colouring' }, target: bottle, units: 1, seq: 2 },
    { action: 'add', subject: { item: 'dish-soap' }, target: bottle, units: 1, seq: 3 },
    { action: 'add', subject: { item: 'vinegar' }, target: bottle, units: vinegar, seq: 4 },
  ]

  it('keeps its colour while the reaction is weak and turns at full strength', () => {
    expect(tintOf(titration, benchWith(4), bottle)).toBeNull()
    expect(tintOf(titration, benchWith(5), bottle)).toBe('--color-3d-acid')
  })

  it('leaves the mix its own colour when the reaction colours a thing in it, or only a solid has one', () => {
    const drops = { ...titration, reactions: titration.reactions.map((r) => ({ ...r, effect: 'bubbles' as const })) }
    expect(tintOf(drops, benchWith(5), bottle)).toBeNull()
    const marker: LabModel = { ...model, reactions: [], items: model.items.map((i) => (i.slug === 'food-colouring' ? { ...i, form: 'solid' } : i)) }
    expect(tintOf(marker, benchWith(4), bottle)).toBeNull()
  })
})
