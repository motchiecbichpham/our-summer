import { describe, expect, it } from 'vitest'
import { type LabFact, type LabItem } from '../../api/types'
import { SET_UP, VOLCANO_RULES } from '../../../../server/src/lab/fixtures'
import { apply, type LabIntent, type LabModel } from '../lab/practice/labBench'
import { QUIET } from './coach'
import { LabCoachBrain } from './labCoach'
import { labCoachKey, labCoachParams } from './labCoachText'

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
const STEPS = 3
const LATER = QUIET.ruleGapMs + 1

/** Applies an intent; returns the bench after it and what the brain decided. */
function act(brain: LabCoachBrain, bench: LabFact[], intent: LabIntent, now: number) {
  const outcome = apply(model, bench, intent)
  const after = outcome.kind === 'applied' ? outcome.bench : bench
  return { bench: after, decision: brain.outcome(after, outcome, now) }
}

const tx = {
  inline: (s: string) => `«${s}»`,
  amountOf: (s: string, n: number) => `${n} of ${s}`,
} as unknown as Parameters<typeof labCoachParams>[1]

describe('Pin on the lab bench', () => {
  it('"Help me" climbs from a pointer to the step, to the item, to the full move', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    const keys = [1, 2, 3].map((n) => labCoachKey(model, brain.ask([], null, n)))
    expect(keys).toEqual(['coach.lab.hint.1', 'coach.lab.hint.place.2', 'coach.lab.hint.place.3'])
  })

  it('aims the hint at the item in hand and names the amount at level 3', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    brain.ask(SET_UP, 'baking-soda', 0)
    brain.ask(SET_UP, 'baking-soda', 1)
    const d = brain.ask(SET_UP, 'baking-soda', 2)
    expect(labCoachKey(model, d)).toBe('coach.lab.hint.add.3')
    expect(d.focusKey).toBe('bottle-or-cup#1')
    expect(labCoachParams(model, tx, d)).toMatchObject({
      step: 1,
      item: '«baking-soda»',
      container: '«bottle-or-cup»',
      amount: '2 of baking-soda',
    })
  })

  it('first fixes a container with something wrong in it', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    let bench = SET_UP
    bench = act(brain, bench, { kind: 'add', substance: 'vinegar', container: bottle }, 0).bench
    const d = brain.ask(bench, null, 1)
    expect(labCoachKey(model, d)).toBe('coach.lab.hint.fix')
    expect(d.focusKey).toBe('bottle-or-cup#1')
  })

  it('speaks on the first mistake, then on the same mistake again', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    const wrong: LabIntent = { kind: 'add', substance: 'salt', container: bottle }
    const first = act(brain, SET_UP, wrong, 0)
    expect(first.decision?.rule).toBe('first_mistake')
    const emptied = act(brain, first.bench, { kind: 'empty', container: bottle }, 1).bench
    const again = act(brain, emptied, wrong, LATER)
    expect(again.decision?.rule).toBe('repeat_mistake')
    expect(labCoachKey(model, again.decision!)).toBe('coach.lab.repeatMistake')
  })

  it('steps in after the same warning three times', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    const blocked: LabIntent = { kind: 'add', substance: 'vinegar', container: bottle }
    expect(act(brain, [], blocked, 1).decision).toBeNull()
    expect(act(brain, [], blocked, 2).decision).toBeNull()
    const d = act(brain, [], blocked, 3).decision
    expect(d?.rule).toBe('wrong_order')
    expect(labCoachKey(model, d!)).toBe('coach.lab.sameWarning')
  })

  it('stays quiet when hidden, but still answers "Help me"', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    brain.mode = 'hidden'
    expect(act(brain, SET_UP, { kind: 'add', substance: 'salt', container: bottle }, 0).decision).toBeNull()
    expect(brain.tick([], QUIET.idleMs + 1)).toBeNull()
    expect(brain.ask([], null, QUIET.idleMs + 2).rule).toBe('asked')
  })

  it('gives an idle hint after a quiet while, not during a drag', () => {
    const brain = new LabCoachBrain(model, STEPS, 0)
    brain.setGesture(true)
    expect(brain.tick([], QUIET.idleMs + 1)).toBeNull()
    brain.setGesture(false)
    const d = brain.tick([], QUIET.idleMs + 2)
    expect(d).toMatchObject({ rule: 'idle', level: 1 })
  })
})
