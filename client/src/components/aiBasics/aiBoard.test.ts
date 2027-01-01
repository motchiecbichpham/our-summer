import { describe, expect, it } from 'vitest'
import { AI_ACTIVITIES } from '../../../../server/src/ai/fixtures'
import {
  type AiActivity,
  type AiNextWordActivity,
  type AiNextWordState,
  type AiSequenceState,
  type AiSortActivity,
  type AiSortState,
  type AiStoryActivity,
  type AiStoryState,
  type AiTrainState,
} from '../../api/types'
import {
  addStep,
  chooseWord,
  clearSentence,
  isKeyMoment,
  moveStep,
  pickChoice,
  placeCard,
  removeStep,
  runNow,
  takeOut,
  testNow,
  toggleExample,
} from './aiBoard'
import { initialState, isDone, leastLikely, MAX_AI_TRIES } from './aiRules'

const activity = (slug: string): AiActivity => {
  const a = AI_ACTIVITIES[slug]
  if (!a) throw new Error(`No activity for ${slug}`)
  return a
}

describe('sort', () => {
  const sort = activity('what-can-ai-do') as AiSortActivity
  const empty = initialState(sort) as AiSortState

  it('places a card once, moving it when placed again, and takes it out', () => {
    const once = placeCard(empty, 'calculator', 'learned')
    const moved = placeCard(once, 'calculator', 'rules')
    expect(moved.placed).toEqual([{ card: 'calculator', bin: 'rules' }])
    expect(takeOut(moved, 'calculator').placed).toEqual([])
    expect(empty.placed).toEqual([])
  })

  it('is done when every card is in its right bin, and the last card is the key moment', () => {
    const cards = sort.cards
    const allButLast = cards.slice(0, -1).reduce((s, c) => placeCard(s, c.id, c.bin), empty)
    const last = cards[cards.length - 1]
    if (!last) throw new Error('No cards')
    const all = placeCard(allButLast, last.id, last.bin)
    expect(isKeyMoment(allButLast, all, sort)).toBe(true)
    expect(isKeyMoment(empty, allButLast, sort)).toBe(false)
    expect(isDone(all, sort)).toBe(true)
  })
})

describe('train', () => {
  const train = activity('feed-the-machine')
  const start = initialState(train) as AiTrainState

  it('toggles examples and tests with the set as it is', () => {
    const added = toggleExample(start, 'apple-red')
    expect(added.training).toContain('apple-red')
    expect(toggleExample(added, 'apple-red').training).toEqual(start.training)
    const tested = testNow(start)
    expect(tested.tests).toEqual([start.training])
    expect(isKeyMoment(start, tested, train)).toBe(true)
    expect(isKeyMoment(tested, testNow(tested), train)).toBe(false)
  })

  it('does not test an empty set and keeps the latest tries only', () => {
    const none: AiTrainState = { mode: 'train', training: [], tests: [] }
    expect(testNow(none)).toBe(none)
    let many = start
    for (let i = 0; i < MAX_AI_TRIES + 5; i++) many = testNow(many)
    expect(many.tests).toHaveLength(MAX_AI_TRIES)
  })
})

describe('sequence', () => {
  const seq: AiSequenceState = { mode: 'sequence', program: [], runs: [] }

  it('adds a step once, moves and removes it, and runs the program', () => {
    const two = addStep(addStep(addStep(seq, 'a'), 'b'), 'a')
    expect(two.program).toEqual(['a', 'b'])
    expect(moveStep(two, 1, -1).program).toEqual(['b', 'a'])
    expect(moveStep(two, 0, -1)).toBe(two)
    expect(moveStep(two, 1, 1)).toBe(two)
    expect(removeStep(two, 0).program).toEqual(['b'])
    expect(runNow(seq)).toBe(seq)
    expect(runNow(two).runs).toEqual([['a', 'b']])
  })
})

describe('story', () => {
  const story = activity('the-perfect-essay') as AiStoryActivity
  const empty = initialState(story) as AiStoryState

  it('keeps every choice in order, and the last good one is the key moment', () => {
    const choiceIn = (i: number, good: boolean) => {
      const scene = story.scenes[i]
      const choice = scene?.choices.find((c) => c.good === good)
      if (!scene || !choice) throw new Error('Bad fixture')
      return [scene.id, choice.id] as const
    }
    const wrong = pickChoice(empty, ...choiceIn(0, false))
    expect(isKeyMoment(empty, wrong, story)).toBe(false)
    const beforeLast = story.scenes.slice(0, -1).reduce((s, _, i) => pickChoice(s, ...choiceIn(i, true)), wrong)
    const all = pickChoice(beforeLast, ...choiceIn(story.scenes.length - 1, true))
    expect(all.picks).toHaveLength(story.scenes.length + 1)
    expect(isKeyMoment(beforeLast, all, story)).toBe(true)
    expect(isDone(beforeLast, story)).toBe(false)
    expect(isDone(all, story)).toBe(true)
    expect(empty.picks).toEqual([])
  })
})

describe('next word', () => {
  const words = activity('why-chatbots-make-things-up') as AiNextWordActivity
  const empty = initialState(words) as AiNextWordState

  it('adds words to one sentence, clears it, and the last word is the key moment', () => {
    let state = empty
    let before = state
    for (const s of words.sentences) {
      let word = s.start
      for (let i = 0; i < s.length; i++) {
        const next = leastLikely(words, word)
        if (!next) throw new Error(`No word after ${word}`)
        before = state
        state = chooseWord(state, s.id, next)
        word = next
      }
    }
    expect(isKeyMoment(before, state, words)).toBe(true)
    expect(isDone(state, words)).toBe(true)
    const first = words.sentences[0]
    if (!first) throw new Error('No sentences')
    expect(clearSentence(state, first.id).sentences.find((s) => s.sentence === first.id)?.words).toEqual([])
  })
})
