import { describe, expect, it } from 'vitest'
import { type AiSequenceActivity, type AiTrainActivity } from '../types/aiBasics.js'
import {
  classify,
  initialState,
  isDone,
  leastLikely,
  newMistakes,
  progressOf,
  runProgram,
  scoreOf,
  stateErrors,
  stateProblem,
  testResults,
} from './check.js'
import { AI_ACTIVITIES, AI_CASES } from './fixtures.js'

const activity = (slug: string) => {
  const a = AI_ACTIVITIES[slug]
  if (!a) throw new Error(`No fixture for ${slug}`)
  return a
}

describe('AI activity rules on the shared states', () => {
  it.each(AI_CASES)('$slug: $name', ({ slug, state, problem, errors, done, progress }) => {
    const a = activity(slug)
    const found = stateProblem(state, a)
    if (problem === null) expect(found).toBeNull()
    else expect(found).toContain(problem)
    expect(stateErrors(state, a)).toEqual(errors)
    expect(isDone(state, a)).toBe(done)
    expect(progressOf(state, a)).toEqual(progress)
  })

  it.each(Object.entries(AI_ACTIVITIES))('%s starts valid and not done', (_slug, a) => {
    const start = initialState(a)
    expect(stateProblem(start, a)).toBeNull()
    expect(isDone(start, a)).toBe(false)
  })
})

describe('Train: the nearest-example rule (FR-4)', () => {
  const fruit = activity('data-is-food') as AiTrainActivity
  const start = fruit.start

  it('labels each test fruit by its nearest example: 6 of 10 with the 3 seeded examples (AC-5)', () => {
    const results = testResults(start, fruit)
    expect(results.filter((r) => r.correct).map((r) => r.id)).toEqual([
      'test-tomato-1', 'test-tomato-2', 'test-tomato-3', 'test-orange-1', 'test-orange-2', 'test-orange-3',
    ])
    expect(results.find((r) => r.id === 'test-apple-1')?.label).toBe('tomato')
    expect(scoreOf(start, fruit)).toBe(6)
  })

  it('reaches the target with every example', () => {
    expect(scoreOf(fruit.examples.map((e) => e.id), fruit)).toBe(10)
  })

  it('gives the same labels and confidence for the same training set', () => {
    expect(testResults(start, fruit)).toEqual(testResults([...start], fruit))
  })

  it('knows nothing with an empty training set, and is fully sure with one class', () => {
    expect(classify([], [9, 1, 1, 1], fruit)).toBeNull()
    expect(classify(['apple-red'], [1, 9, 1, 1], fruit)).toEqual({ label: 'apple', confidence: 100 })
  })

  it('picks the first example on a tie, and is 50% sure when both are as near', () => {
    const tie: AiTrainActivity = {
      ...fruit,
      examples: [
        { id: 'a', emoji: '', label: '', answer: 'apple', features: [0, 0] },
        { id: 'b', emoji: '', label: '', answer: 'tomato', features: [2, 0] },
      ],
    }
    expect(classify(['a', 'b'], [1, 0], tie)).toEqual({ label: 'apple', confidence: 50 })
    expect(classify(['b', 'a'], [1, 0], tie)).toEqual({ label: 'tomato', confidence: 50 })
  })

  it('calls the black cats dogs until a black cat is in the data (bias)', () => {
    const pets = activity('when-ai-gets-it-wrong') as AiTrainActivity
    const wrong = testResults(pets.start, pets).filter((r) => !r.correct)
    expect(wrong.map((r) => `${r.id}:${r.label}`)).toEqual(['test-cat-black-1:dog', 'test-cat-black-2:dog'])
    expect(scoreOf([...pets.start, 'cat-black-1'], pets)).toBe(6)
  })
})

describe('Sequence: the robot plays the program literally', () => {
  const sandwich = activity('exact-instructions') as AiSequenceActivity

  it('stops at the first step whose needs did not run, with its line (AC-7)', () => {
    const run = runProgram(['open-bag', 'take-bread', 'take-knife'], sandwich)
    expect(run).toMatchObject({ played: 2, stoppedAt: 'take-knife', ok: false })
    expect(run.message).toBe(sandwich.steps.find((s) => s.id === 'take-knife')?.fail)
  })

  it('says the sandwich is unfinished when steps are missing, and done when all ran', () => {
    expect(runProgram(['open-drawer'], sandwich)).toEqual({ played: 1, stoppedAt: null, message: sandwich.unfinished, ok: false })
    expect(runProgram(sandwich.goal, sandwich)).toEqual({ played: 7, stoppedAt: null, message: sandwich.success, ok: true })
  })
})

describe('Next word', () => {
  it('finds the least likely word', () => {
    const words = activity('guess-the-next-word')
    if (words.mode !== 'next-word') throw new Error('wrong mode')
    expect(leastLikely(words, 'my-cat')).toBe('drives-a-bus')
    expect(leastLikely(words, 'to-mars')).toBeNull()
  })
})

describe('mistakes (BR-1)', () => {
  const sortRules = activity('is-it-ai')

  it('counts a card put in a wrong bin once, even when it is taken out and put back there (AC-6)', () => {
    const empty = initialState(sortRules)
    const wrong = { mode: 'sort' as const, placed: [{ card: 'calculator', bin: 'learned' }] }
    expect(newMistakes(empty, wrong, sortRules)).toBe(1)
    expect(newMistakes(wrong, wrong, sortRules)).toBe(0)
  })

  it('counts each failed run once', () => {
    const sandwich = activity('exact-instructions')
    const one = { mode: 'sequence' as const, program: ['take-knife'], runs: [['take-knife']] }
    const two = { ...one, runs: [['take-knife'], ['take-knife']] }
    expect(newMistakes(initialState(sandwich), one, sandwich)).toBe(1)
    expect(newMistakes(one, two, sandwich)).toBe(1)
  })

  it('has none in Train and Next word', () => {
    const fruit = activity('data-is-food')
    expect(stateErrors({ mode: 'train', training: [], tests: [['apple-red']] }, fruit)).toEqual([])
  })
})
