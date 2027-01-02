import { describe, expect, it } from 'vitest'
import { type LabFact, type LabItem, type LabProgress } from '../../../api/types'
import { SET_UP, VOLCANO_RULES } from '../../../../../server/src/lab/fixtures'
import { leadReaction, type LabModel } from './labBench'
import { benchViewOf, firstPhase, guessComesFirst, guessOutcome, isWelcomeBack, reactionToPlay } from './labPracticeRules'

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
      form: i.slug === 'baking-soda' ? 'powder' : null,
      unit: null,
      measure: null,
    }),
  ),
}

const bottle = { item: 'bottle-or-cup', instance: 1 }
const add = (item: string, units: number, seq: number): LabFact => ({ action: 'add', subject: { item }, target: bottle, units, seq })

const progress = (changes: Partial<LabProgress> = {}): LabProgress => ({
  status: 'in_progress',
  attempt: 1,
  bench: null,
  benchVersion: 0,
  activeSeconds: 0,
  mistakes: 0,
  bestSeconds: null,
  attemptFinishedAt: null,
  ...changes,
})

const prediction = {
  question: 'What will happen when you pour in the vinegar?',
  options: [
    { id: 'nothing', text: 'Nothing: it just gets wet' },
    { id: 'foam', text: 'Foam rises and pours out' },
  ],
  myGuess: null,
  guessedInAttempt: null,
}

describe('lab page rules', () => {
  it('opens on the intro, "Start again?", done or the bench', () => {
    expect(firstPhase(progress(), false, false)).toBe('intro')
    expect(firstPhase(progress(), true, false)).toBe('restart')
    expect(firstPhase(progress({ attemptFinishedAt: '2026-12-09T10:00:00.000Z' }), false, false)).toBe('done')
    expect(firstPhase(progress({ bench: SET_UP }), false, false)).toBe('playing')
    expect(firstPhase(progress(), true, true)).toBe('playing')
    expect(isWelcomeBack(progress({ activeSeconds: 12 }), false)).toBe(true)
    expect(isWelcomeBack(progress(), false)).toBe(false)
  })

  it('asks the guess before the first add of the last step, once per attempt', () => {
    const vinegar = { kind: 'add', substance: 'vinegar', container: bottle } as const
    const state = { prediction, guessedAttempt: null, attempt: 1, lastStep: 3 }
    expect(guessComesFirst(model, vinegar, state)).toBe(true)
    expect(guessComesFirst(model, { ...vinegar, substance: 'baking-soda' }, state)).toBe(false)
    expect(guessComesFirst(model, vinegar, { ...state, guessedAttempt: 1 })).toBe(false)
    expect(guessComesFirst(model, vinegar, { ...state, prediction: null })).toBe(false)
  })

  it('plays the same reaction again weaker', () => {
    const fizz = [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 3, 2), add('dish-soap', 1, 3), add('vinegar', 4, 4)]
    const more = [...fizz, add('vinegar', 1, 5)]
    expect(reactionToPlay(model, null, fizz, bottle)?.strength).toBe('full')
    expect(reactionToPlay(model, leadReaction(model, fizz, bottle), more, bottle)?.strength).toBe('weak')
    expect(reactionToPlay(model, null, SET_UP, bottle)).toBeNull()
  })

  it('never makes a result smaller by stirring, nor one that stays by adding more', () => {
    const foam = [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 3, 2), add('dish-soap', 1, 3), add('vinegar', 4, 4)]
    const stirred: LabFact[] = [...foam, { action: 'stir', target: bottle, seq: 5 }]
    expect(reactionToPlay(model, leadReaction(model, foam, bottle), stirred, bottle, true)?.strength).toBe('full')

    const growing: LabModel = { ...model, reactions: model.reactions.map((r) => ({ ...r, effect: 'crystals' })) }
    const more = [...foam.slice(0, -1), add('vinegar', 5, 4)]
    expect(reactionToPlay(model, leadReaction(model, foam, bottle), more, bottle)?.strength).toBe('weak')
    expect(reactionToPlay(growing, leadReaction(growing, foam, bottle), more, bottle)?.strength).toBe('full')
  })

  it('tells the bench which solid things are in a container', () => {
    const view = benchViewOf(model, [...SET_UP, add('baking-soda', 2, 1), add('raw-egg', 1, 2)], [], null)
    expect(view.containers[0]?.solids).toEqual(['raw-egg'])
  })

  it('draws the placed items and the containers', () => {
    const view = benchViewOf(model, [...SET_UP, add('baking-soda', 2, 1)], ['tray#1'], null)
    expect(view.placed.map((p) => p.key)).toEqual(['tray#1', 'bottle-or-cup#1', 'tablespoon#1'])
    expect(view.placed[1]?.at).toEqual({ on: 'tray#1' })
    expect(view.containers).toEqual([{ key: 'bottle-or-cup#1', fill: 2 / 20, tint: null, powder: true, wrong: false, solids: [] }])
    expect(view.glow).toEqual(['tray#1'])
  })

  it("shows this attempt's guess only", () => {
    const guessed = { ...prediction, myGuess: { optionId: 'foam', correct: true }, guessedInAttempt: 2 }
    expect(guessOutcome(guessed, 2)).toEqual({ text: 'Foam rises and pours out', correct: true })
    expect(guessOutcome(guessed, 3)).toBeNull()
    expect(guessOutcome(null, 1)).toBeNull()
  })
})
