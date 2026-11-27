import { describe, expect, it } from 'vitest'
import { awardsFor, levelFor, type AwardInput } from './award.js'

const base: AwardInput = { kind: 'experiment', firstFinish: false, mistakes: 2, seconds: 100, previousBest: null, fasterCount: 0 }

describe('awardsFor', () => {
  it('gives a first lab finish 100 and a first case finish 150', () => {
    expect(awardsFor({ ...base, firstFinish: true })).toEqual([{ award: 'first', stars: 100 }])
    expect(awardsFor({ ...base, kind: 'case', firstFinish: true })).toEqual([{ award: 'first', stars: 150 }])
  })

  it('gives first and clean together on a first run with no mistakes, never faster', () => {
    expect(awardsFor({ ...base, firstFinish: true, mistakes: 0 })).toEqual([
      { award: 'first', stars: 100 },
      { award: 'clean', stars: 50 },
    ])
  })

  it('gives nothing to a replay with mistakes and no better time', () => {
    expect(awardsFor({ ...base, previousBest: 100 })).toEqual([])
  })

  it('gives faster at exactly 90% of the previous best, rounded down', () => {
    expect(awardsFor({ ...base, previousBest: 100, seconds: 90 })).toEqual([{ award: 'faster-1', stars: 25 }])
    expect(awardsFor({ ...base, previousBest: 100, seconds: 91 })).toEqual([])
    // 90% of 95 is 85.5: 85 counts, 86 doesn't.
    expect(awardsFor({ ...base, previousBest: 95, seconds: 85 })).toHaveLength(1)
    expect(awardsFor({ ...base, previousBest: 95, seconds: 86 })).toEqual([])
  })

  it('numbers faster awards and stops after three', () => {
    expect(awardsFor({ ...base, previousBest: 100, seconds: 50, fasterCount: 2 })).toEqual([{ award: 'faster-3', stars: 25 }])
    expect(awardsFor({ ...base, previousBest: 100, seconds: 50, fasterCount: 3 })).toEqual([])
  })

  it('proposes clean on any run with no mistakes (the insert keeps it once)', () => {
    expect(awardsFor({ ...base, mistakes: 0, previousBest: 100, seconds: 80 })).toEqual([
      { award: 'clean', stars: 50 },
      { award: 'faster-1', stars: 25 },
    ])
  })
})

describe('levelFor', () => {
  const levels = [0, 100, 250, 400, 600, 850, 1200, 1600].map((minStars, i) => ({ level: i + 1, minStars }))

  it('finds the level at each boundary', () => {
    const at = (total: number) => levelFor(total, levels)
    expect([at(0), at(99), at(100), at(249), at(250), at(399), at(400)]).toEqual([1, 1, 2, 2, 3, 3, 4])
    expect([at(599), at(600), at(849), at(850), at(1199), at(1200), at(1599), at(1600), at(5000)]).toEqual([
      4, 5, 5, 6, 6, 7, 7, 8, 8,
    ])
  })

  it('is level 1 with no levels known', () => {
    expect(levelFor(500, [])).toBe(1)
  })
})
