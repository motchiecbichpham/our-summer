import { describe, expect, it } from 'vitest'
import { type RecallResult } from '../api/types'
import { allRight, daysUntil, isSkipped, localDay, starsEarned, withSkip } from './recallRules'

const answer = { questionId: 'a', correct: true, correctOptionId: 'x', why: '' }
const result = (changes: Partial<RecallResult> = {}): RecallResult => ({ results: [answer], stars: null, nextDueAt: null, ...changes })

describe('skip record', () => {
  const today = new Date(2026, 10, 30, 9)

  it('skips until the next local day, per lab and round', () => {
    const raw = withSkip(null, 'mini-volcano', 1, today)
    expect(isSkipped(raw, 'mini-volcano', 1, new Date(2026, 10, 30, 23))).toBe(true)
    expect(isSkipped(raw, 'mini-volcano', 1, new Date(2026, 11, 1, 0, 5))).toBe(false)
    expect(isSkipped(raw, 'mini-volcano', 2, today)).toBe(false)
    expect(isSkipped(raw, 'rainbow-milk', 1, today)).toBe(false)
  })

  it('keeps earlier skips when adding one', () => {
    const raw = withSkip(withSkip(null, 'mini-volcano', 1, today), 'rainbow-milk', 1, today)
    expect(isSkipped(raw, 'mini-volcano', 1, today)).toBe(true)
    expect(isSkipped(raw, 'rainbow-milk', 1, today)).toBe(true)
  })

  it('starts again from unreadable or missing input', () => {
    expect(isSkipped('{not json', 'mini-volcano', 1, today)).toBe(false)
    expect(isSkipped(null, 'mini-volcano', 1, today)).toBe(false)
    expect(isSkipped(withSkip('[1]', 'mini-volcano', 1, today), 'mini-volcano', 1, today)).toBe(true)
  })

  it('writes the local day as year-month-day', () => {
    expect(localDay(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('recall results', () => {
  it('counts days to the next check, at least one', () => {
    const now = new Date('2026-12-09T10:00:00Z')
    expect(daysUntil('2026-12-12T10:00:00Z', now)).toBe(3)
    expect(daysUntil('2026-12-09T11:00:00Z', now)).toBe(1)
  })

  it('knows whether every answer was right and the stars earned', () => {
    const award = { kind: 'recall' as const, stars: 10, contentKind: 'experiment' as const, contentSlug: 'mini-volcano', contentTitle: null, awardedAt: '' }
    expect(allRight(result())).toBe(true)
    expect(allRight(result({ results: [answer, { ...answer, correct: false }] }))).toBe(false)
    expect(starsEarned(result())).toBe(0)
    expect(starsEarned(result({ stars: { awards: [award], totalBefore: 0, totalAfter: 10, levelBefore: 1, levelAfter: 1 } }))).toBe(10)
  })
})
