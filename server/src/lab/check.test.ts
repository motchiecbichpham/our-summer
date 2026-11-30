import { describe, expect, it } from 'vitest'
import { type LabFact, type LabRules } from '../types/labPractice.js'
import { benchErrors, benchProblem, filledContainers, isDone, reactionsIn, whatIfOutcome, whatIfRules } from './check.js'
import { BENCHES, CABBAGE_BENCHES, CABBAGE_RULES, LABS, MILK_BENCHES, MILK_RULES, SET_UP, VOLCANO_RULES, WHAT_IFS } from './fixtures.js'

const effects = (bench: LabFact[], rules: LabRules) =>
  filledContainers(bench).flatMap((c) => reactionsIn(bench, c, rules).map((s) => `${s.reaction.effect}:${s.strength}`))

const cases = LABS.flatMap(({ slug, rules, benches }) => benches.map((b) => ({ ...b, slug, rules })))

describe('the lab bench rules', () => {
  it.each(cases)('$slug: $name', ({ bench, rules, errors, effects: expected, done }) => {
    expect(benchErrors(bench, rules).map((e) => `${e.kind}:${e.fact.subject.item}`)).toEqual(errors)
    expect(effects(bench, rules)).toEqual(expected)
    expect(isDone(bench, rules)).toBe(done)
    expect(benchProblem(bench, rules)).toBeNull()
  })

  it("turns the mix the reaction's colour: pink in the acids, green in the base", () => {
    const bench = CABBAGE_BENCHES.find((b) => b.name === 'four colours')!.bench
    const tint = (instance: number) => reactionsIn(bench, { item: 'bottle-or-cup', instance }, CABBAGE_RULES)[0]?.tint
    expect([2, 3, 4].map(tint)).toEqual(['--color-3d-acid', '--color-3d-acid', '--color-3d-base'])
    expect(reactionsIn(bench, { item: 'bottle-or-cup', instance: 1 }, CABBAGE_RULES)).toEqual([])
  })

  it('keeps the first colour in the mix when the reaction has none (milk under the drops)', () => {
    const bench = MILK_BENCHES.find((b) => b.name === 'the swirl')!.bench
    expect(reactionsIn(bench, { item: 'shallow-plate', instance: 1 }, MILK_RULES)[0]?.tint).toBe('--color-3d-milk')
  })

  it('counts an add into the wrong cup as extra, even when the substance belongs in another cup', () => {
    const bench = CABBAGE_BENCHES.find((b) => b.name === 'vinegar in the water cup')!.bench
    expect(benchErrors(bench, CABBAGE_RULES).map((e) => `${e.kind}:${e.fact.target.instance}`)).toEqual(['extra:1'])
  })

  it('tints the reaction with the first colour in the mix', () => {
    const volcano = BENCHES.find((b) => b.name === 'the volcano')!.bench
    const [state] = reactionsIn(volcano, { item: 'bottle-or-cup', instance: 1 }, VOLCANO_RULES)
    expect(state?.tint).toBe('--color-3d-lava')
  })

  it('is never done without a goal', () => {
    const volcano = BENCHES.find((b) => b.name === 'the volcano')!.bench
    expect(isDone(volcano, { ...VOLCANO_RULES, goal: [] })).toBe(false)
  })

  it.each<[string, LabFact[]]>([
    ['an unknown item', [{ action: 'place', subject: { item: 'cup', instance: 1 }, target: { spot: 'table-left' } }]],
    ['an instance past the quantity', [{ action: 'place', subject: { item: 'tray', instance: 2 }, target: { spot: 'table-left' } }]],
    ['a substance put down', [{ action: 'place', subject: { item: 'salt', instance: 1 }, target: { spot: 'table-left' } }]],
    ['two items on one spot', [
      { action: 'place', subject: { item: 'tray', instance: 1 }, target: { spot: 'table-left' } },
      { action: 'place', subject: { item: 'tablespoon', instance: 1 }, target: { spot: 'table-left' } },
    ]],
    ['a place on something that is not a surface', [
      { action: 'place', subject: { item: 'tray', instance: 1 }, target: { item: 'bottle-or-cup', instance: 1 } },
    ]],
    ['an add into something that is not a container', [
      { action: 'add', subject: { item: 'salt' }, target: { item: 'tray', instance: 1 }, units: 1, seq: 1 },
    ]],
    ['an add of something that is not a substance', [
      { action: 'add', subject: { item: 'tablespoon' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 1, seq: 1 },
    ]],
    ['more than the container holds', [
      { action: 'add', subject: { item: 'vinegar' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 15, seq: 1 },
      { action: 'add', subject: { item: 'salt' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 6, seq: 2 },
    ]],
    ['the same fact twice', [SET_UP[0]!, SET_UP[0]!]],
  ])('refuses a bench with %s', (_name, bench) => {
    expect(benchProblem(bench, VOLCANO_RULES)).not.toBeNull()
  })
})

describe('What ifs', () => {
  it.each(WHAT_IFS)('$slug, $id: the changed steps give the seeded result', ({ rules, change, watch, bench, outcome }) => {
    const changed = whatIfRules(rules, change)
    expect(benchProblem(bench, changed)).toBeNull()
    expect(benchErrors(bench, changed)).toEqual([])
    expect(whatIfOutcome(bench, changed, watch)).toEqual(outcome)
  })

  it('has no result before every changed step is done', () => {
    const { rules, change, watch, bench } = WHAT_IFS[0]!
    expect(whatIfOutcome(bench.slice(0, -1), whatIfRules(rules, change), watch)).toBeNull()
  })

  it('takes a removed item off the shelf with its goal rows, and puts a swapped item in the other one’s rows', () => {
    const noSoap = whatIfRules(VOLCANO_RULES, { remove: ['dish-soap'], swap: [] })
    expect(noSoap.items.map((i) => i.slug)).not.toContain('dish-soap')
    expect(noSoap.goal.map((g) => g.subject)).not.toContain('dish-soap')
    const salt = whatIfRules(VOLCANO_RULES, { remove: [], swap: [{ from: 'baking-soda', to: 'salt' }] })
    expect(salt.items.map((i) => i.slug)).not.toContain('baking-soda')
    expect(salt.goal.find((g) => g.step === 1 && g.action === 'add')?.subject).toBe('salt')
    expect(salt.reactions).toBe(VOLCANO_RULES.reactions)
  })

  it('reads the watched instance: the swapped cup 4, not cup 2', () => {
    const c = WHAT_IFS.find((w) => w.id === 'water-in-cup-four')!
    expect(whatIfOutcome(c.bench, whatIfRules(c.rules, c.change), { item: 'bottle-or-cup', instance: 2 })).toEqual({
      effect: 'colour',
      colourToken: '--color-3d-acid',
    })
  })
})
