import { describe, expect, it } from 'vitest'
import { AI_ACTIVITIES } from '../../../../server/src/ai/fixtures'
import {
  type AiActivity,
  type AiNextWordActivity,
  type AiNextWordState,
  type AiPixelsState,
  type AiSequenceState,
  type AiSortActivity,
  type AiSortState,
  type AiTrainState,
} from '../../api/types'
import {
  addStep,
  checkNow,
  chooseWord,
  clearSentence,
  flipCell,
  isKeyMoment,
  moveStep,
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
  const sort = activity('is-it-ai') as AiSortActivity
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
  const train = activity('data-is-food')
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

describe('pixels', () => {
  it('flips a cell both ways and checks the grid', () => {
    const grid: AiPixelsState = { mode: 'pixels', grid: '0000', checks: [] }
    const on = flipCell(grid, 2)
    expect(on.grid).toBe('0010')
    expect(flipCell(on, 2).grid).toBe('0000')
    expect(flipCell(grid, 9)).toBe(grid)
    expect(checkNow(on).checks).toEqual(['0010'])
  })
})

describe('next word', () => {
  const words = activity('guess-the-next-word') as AiNextWordActivity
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
