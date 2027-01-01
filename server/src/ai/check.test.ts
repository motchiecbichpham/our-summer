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
  const mangoes = activity('feed-the-machine') as AiTrainActivity
  const { start } = mangoes

  it('labels by the nearest example: soft green and hard yellow mangoes are wrong at the start (AC-5)', () => {
    const wrong = testResults(start, mangoes).filter((r) => !r.correct)
    expect(wrong.map((r) => `${r.id}:${r.label}`).sort()).toEqual([
      'new-green-ripe-1:unripe', 'new-green-ripe-2:unripe', 'new-yellow-hard-1:ripe', 'new-yellow-hard-2:ripe',
    ])
  })

  it('needs both missing kinds to reach the target; more of the same changes nothing', () => {
    expect(scoreOf([...start, 'ripe-orange'], mangoes)).toBe(6)
    expect(scoreOf([...start, 'ripe-green'], mangoes)).toBeLessThan(mangoes.target)
    expect(scoreOf([...start, 'ripe-green', 'hard-yellow'], mangoes)).toBe(10)
  })

  it('knows nothing with an empty training set, and is fully sure with one class', () => {
    expect(classify([], [9, 1], mangoes)).toBeNull()
    expect(classify(['ripe-yellow'], [1, 1], mangoes)).toEqual({ label: 'ripe', confidence: 100 })
  })

  it('picks the first example on a tie, and is 50% sure when both are as near', () => {
    const tie: AiTrainActivity = {
      ...mangoes,
      examples: [
        { id: 'a', emoji: '', label: '', answer: 'ripe', features: [0, 0] },
        { id: 'b', emoji: '', label: '', answer: 'unripe', features: [2, 0] },
      ],
    }
    expect(classify(['a', 'b'], [1, 0], tie)).toEqual({ label: 'ripe', confidence: 50 })
    expect(classify(['b', 'a'], [1, 0], tie)).toEqual({ label: 'unripe', confidence: 50 })
  })

  it('judges characters by their looks until the data shows what they do (bias)', () => {
    const game = activity('the-unfair-game') as AiTrainActivity
    const wrong = (training: string[]) => testResults(training, game).filter((r) => !r.correct).map((r) => r.id).sort()
    expect(wrong(game.start)).toEqual(['meet-doctor', 'meet-guard', 'meet-thief'])
    expect(wrong([...game.start, 'healer'])).toEqual(['meet-thief'])
    expect(wrong([...game.start, 'healer', 'trickster'])).toEqual([])
  })
})

describe('Sequence: the plan is played literally', () => {
  const plan = activity('build-it-in-order') as AiSequenceActivity

  it('stops at the first step whose needs did not run, with its line (AC-7)', () => {
    const run = runProgram(['ask', 'collect', 'train'], plan)
    expect(run).toMatchObject({ played: 2, stoppedAt: 'train', ok: false })
    expect(run.message).toBe(plan.steps.find((s) => s.id === 'train')?.fail)
  })

  it('is unfinished when steps are missing, and done when all ran', () => {
    expect(runProgram(['ask'], plan)).toEqual({ played: 1, stoppedAt: null, message: plan.unfinished, ok: false })
    expect(runProgram(plan.goal, plan)).toEqual({ played: 8, stoppedAt: null, message: plan.success, ok: true })
  })
})

describe('Next word', () => {
  it('finds the least likely word', () => {
    const words = activity('why-chatbots-make-things-up')
    if (words.mode !== 'next-word') throw new Error('wrong mode')
    expect(leastLikely(words, 'first-umbrella')).toBe('was-painted')
    expect(leastLikely(words, 'in-1715')).toBeNull()
  })
})

describe('mistakes (BR-1)', () => {
  it('counts a card put in a wrong bin once, even when it is taken out and put back there (AC-6)', () => {
    const cards = activity('what-can-ai-do')
    const wrong = { mode: 'sort' as const, placed: [{ card: 'dream', bin: 'can' }] }
    expect(newMistakes(initialState(cards), wrong, cards)).toBe(1)
    expect(newMistakes(wrong, wrong, cards)).toBe(0)
  })

  it('counts each failed run once', () => {
    const plan = activity('build-it-in-order')
    const one = { mode: 'sequence' as const, program: ['train'], runs: [['train']] }
    const two = { ...one, runs: [['train'], ['train']] }
    expect(newMistakes(initialState(plan), one, plan)).toBe(1)
    expect(newMistakes(one, two, plan)).toBe(1)
  })

  it('counts a story choice that goes badly, not the good one', () => {
    const story = activity('the-perfect-essay')
    if (story.mode !== 'story') throw new Error('wrong mode')
    const scene = story.scenes[0]
    const pick = (good: boolean) => ({ scene: scene?.id ?? '', choice: scene?.choices.find((c) => c.good === good)?.id ?? '' })
    const wrong = { mode: 'story' as const, picks: [pick(false)] }
    expect(newMistakes(initialState(story), wrong, story)).toBe(1)
    expect(newMistakes(wrong, { mode: 'story', picks: [pick(false), pick(true)] }, story)).toBe(0)
  })

  it('has none in Train and Next word', () => {
    const mangoes = activity('feed-the-machine')
    expect(stateErrors({ mode: 'train', training: [], tests: [['ripe-gold']] }, mangoes)).toEqual([])
  })
})
