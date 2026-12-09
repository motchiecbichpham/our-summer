import AsyncStorage from '@react-native-async-storage/async-storage'

import { type RecallResult } from '../../../shared'
import { allRight, daysUntil, localDay, skipToday, skippedToday, starsEarned } from './learningDisplay'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)

beforeEach(() => AsyncStorage.clear())

const right = { questionId: 'a', correct: true, correctOptionId: 'x', why: '' }
const result = (changes: Partial<RecallResult>): RecallResult => ({ results: [right], stars: null, nextDueAt: null, ...changes })

describe('recall skip', () => {
  const morning = new Date(2026, 11, 9, 8)

  it('hides a round for the rest of that local day', async () => {
    await skipToday('mini-volcano', 1, morning)
    expect(await skippedToday('mini-volcano', 1, new Date(2026, 11, 9, 23, 59))).toBe(true)
  })

  it('shows the round again the next day', async () => {
    await skipToday('mini-volcano', 1, morning)
    expect(await skippedToday('mini-volcano', 1, new Date(2026, 11, 10, 0, 1))).toBe(false)
  })

  it('keeps each experiment and round apart', async () => {
    await skipToday('mini-volcano', 1, morning)
    expect(await skippedToday('mini-volcano', 2, morning)).toBe(false)
    expect(await skippedToday('rainbow-milk', 1, morning)).toBe(false)
  })

  it('shows the round when the stored value is not readable', async () => {
    await AsyncStorage.setItem('our-summer.recall-skipped', '{not json')
    expect(await skippedToday('mini-volcano', 1, morning)).toBe(false)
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

  it('knows whether every answer was right', () => {
    expect(allRight(result({}))).toBe(true)
    expect(allRight(result({ results: [right, { ...right, correct: false }] }))).toBe(false)
  })

  it('adds up the stars of the awards', () => {
    const award = { kind: 'recall' as const, stars: 10, contentKind: 'experiment' as const, contentSlug: 'mini-volcano', contentTitle: null, awardedAt: '' }
    expect(starsEarned(result({}))).toBe(0)
    expect(starsEarned(result({ stars: { awards: [award], totalBefore: 0, totalAfter: 10, levelBefore: 1, levelAfter: 1 } }))).toBe(10)
  })
})
