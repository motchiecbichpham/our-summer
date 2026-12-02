import { describe, expect, it } from 'vitest'
import { AI_ACTIVITIES } from '../../../../server/src/ai/fixtures'
import {
  type AiActivity,
  type AiPixelsActivity,
  type AiPixelsState,
  type AiSequenceActivity,
  type AiSequenceState,
  type AiSortActivity,
  type AiSortState,
  type AiTrainActivity,
  type AiTrainState,
} from '../../api/types'
import { checkNow, placeCard, runNow, testNow } from './aiBoard'
import { aiFeedback } from './aiFeedback'
import { initialState } from './aiRules'

const activity = <A extends AiActivity>(slug: string): A => {
  const a = AI_ACTIVITIES[slug]
  if (!a) throw new Error(`No activity for ${slug}`)
  return a as A
}

describe('AI feedback', () => {
  it('says why a card is in the wrong bin, and nothing when a card is taken out', () => {
    const sort = activity<AiSortActivity>('is-it-ai')
    const empty = initialState(sort) as AiSortState
    const card = sort.cards[0]
    const wrongBin = sort.bins.find((b) => b.id !== card?.bin)
    if (!card || !wrongBin) throw new Error('Bad fixture')
    expect(aiFeedback(empty, placeCard(empty, card.id, wrongBin.id), sort)).toEqual({
      tone: 'error',
      key: 'ai.fb.sortWrong',
      values: { why: card.why },
    })
    expect(aiFeedback(empty, placeCard(empty, card.id, card.bin), sort)?.tone).toBe('ok')
    expect(aiFeedback(placeCard(empty, card.id, card.bin), empty, sort)).toBeNull()
  })

  it('gives the score after a test, below the target first', () => {
    const train = activity<AiTrainActivity>('data-is-food')
    const start = initialState(train) as AiTrainState
    expect(aiFeedback(start, testNow(start), train)).toMatchObject({ tone: 'warn', key: 'ai.fb.trainScore', values: { n: 6 } })
    const all = { ...start, training: train.examples.map((e) => e.id) }
    expect(aiFeedback(all, testNow(all), train)).toMatchObject({ tone: 'ok', values: { n: 10 } })
  })

  it("quotes the robot when a run stops, and the success line when it reaches the goal", () => {
    const seq = activity<AiSequenceActivity>('exact-instructions')
    const empty = initialState(seq) as AiSequenceState
    const reversed = { ...empty, program: [...seq.goal].reverse() }
    expect(aiFeedback(reversed, runNow(reversed), seq)?.key).toBe('ai.fb.runStopped')
    const right = { ...empty, program: seq.goal }
    expect(aiFeedback(right, runNow(right), seq)).toEqual({ tone: 'ok', key: 'ai.fb.runOk', values: { message: seq.success } })
  })

  it('counts the wrong cells of a check', () => {
    const px = activity<AiPixelsActivity>('patterns-everywhere')
    const empty = initialState(px) as AiPixelsState
    const ones = [...px.target].filter((c) => c === '1').length
    expect(aiFeedback(empty, checkNow(empty), px)).toEqual({ tone: 'error', key: 'ai.fb.pxWrong', values: { n: ones } })
    const right = { ...empty, grid: px.target }
    expect(aiFeedback(right, checkNow(right), px)?.key).toBe('ai.fb.pxMatch')
  })
})
