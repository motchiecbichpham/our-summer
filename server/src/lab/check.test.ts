import { describe, expect, it } from 'vitest'
import { type LabFact } from '../types/labPractice.js'
import { benchErrors, benchProblem, filledContainers, isDone, reactionsIn } from './check.js'
import { BENCHES, SET_UP, VOLCANO_RULES } from './fixtures.js'

const effects = (bench: LabFact[]) =>
  filledContainers(bench).flatMap((c) =>
    reactionsIn(bench, c, VOLCANO_RULES).map((s) => `${s.reaction.effect}:${s.strength}`),
  )

describe('the lab bench rules', () => {
  it.each(BENCHES)('$name', ({ bench, errors, effects: expected, done }) => {
    expect(benchErrors(bench, VOLCANO_RULES).map((e) => `${e.kind}:${e.fact.subject.item}`)).toEqual(errors)
    expect(effects(bench)).toEqual(expected)
    expect(isDone(bench, VOLCANO_RULES)).toBe(done)
    expect(benchProblem(bench, VOLCANO_RULES)).toBeNull()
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
