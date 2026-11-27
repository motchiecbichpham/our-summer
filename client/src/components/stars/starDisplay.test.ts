import { describe, expect, it } from 'vitest'
import { type StarAward, type StarLevel, type StarResult } from '../../api/types'
import { awardSteps, badgeBar, badgeState, barRatio, celebrationOf, levelFor, levelProgress, toGo } from './starDisplay'

const NAMES = ['Wind-up Mouse', 'Spinning Top', 'Rubber Duck Captain', 'Paper Plane Pilot', 'Tin Robot', 'Jack-in-the-box', 'Kite Dragon', 'Rocket Astronaut']
const LEVELS: StarLevel[] = [0, 100, 250, 400, 600, 850, 1200, 1600].map((minStars, i) => ({
  level: i + 1,
  minStars,
  name: NAMES[i]!,
  tagline: 'A line.',
  imageUrl: `/api/device-hub/toy-${i + 1}/images/front-right`,
}))
const level = (n: number) => LEVELS[n - 1]!

const award = (kind: StarAward['kind'], stars: number): StarAward => ({
  kind, stars, contentKind: 'experiment', contentSlug: 'mini-volcano', contentTitle: 'Mini volcano', awardedAt: '2026-11-27T10:00:00.000Z',
})
const result = (totalBefore: number, awards: StarAward[]): StarResult => {
  const totalAfter = totalBefore + awards.reduce((s, a) => s + a.stars, 0)
  return { awards, totalBefore, totalAfter, levelBefore: levelFor(totalBefore, LEVELS), levelAfter: levelFor(totalAfter, LEVELS) }
}

describe('levels and bars', () => {
  it('finds the level at each boundary', () => {
    expect([0, 99, 100, 249, 250, 1599, 1600, 9999].map((t) => levelFor(t, LEVELS))).toEqual([1, 1, 2, 2, 3, 7, 8, 8])
  })

  it('shows progress within the current level', () => {
    expect(levelProgress(430, LEVELS)).toEqual({ bar: { value: 30, max: 200 }, next: level(5), toGo: 170 })
    expect(levelProgress(0, LEVELS)).toEqual({ bar: { value: 0, max: 100 }, next: level(2), toGo: 100 })
    expect(levelProgress(100, LEVELS)).toEqual({ bar: { value: 0, max: 150 }, next: level(3), toGo: 150 })
  })

  it('has no bar at level 8', () => {
    expect(levelProgress(1600, LEVELS)).toBeNull()
    expect(levelProgress(2000, LEVELS)).toBeNull()
  })

  it('gives each badge its state and bar', () => {
    expect([1, 4, 5, 6, 8].map((n) => badgeState(n, 4))).toEqual(['earned', 'earned', 'next', 'locked', 'locked'])
    expect(badgeBar(level(4), 430, LEVELS)).toBeNull()
    expect(badgeBar(level(5), 430, LEVELS)).toEqual({ value: 30, max: 200 })
    expect(badgeBar(level(7), 430, LEVELS)).toEqual({ value: 430, max: 1200 })
    expect(toGo(level(5), 430)).toBe(170)
    expect(toGo(level(1), 430)).toBe(0)
    expect(badgeBar(level(2), 0, LEVELS)).toEqual({ value: 0, max: 100 })
  })

  it('keeps a bar ratio between 0 and 1', () => {
    expect(barRatio({ value: 30, max: 200 })).toBe(0.15)
    expect(barRatio({ value: 300, max: 200 })).toBe(1)
    expect(barRatio({ value: 5, max: 0 })).toBe(1)
  })
})

describe('celebrationOf', () => {
  it('is calm when a replay earned nothing', () => {
    expect(celebrationOf(result(430, []), LEVELS)).toEqual({ kind: 'none', level: 4, final: levelProgress(430, LEVELS) })
  })

  it('fills the bar within a level', () => {
    const c = celebrationOf(result(430, [award('faster', 25)]), LEVELS)
    expect(c).toEqual({ kind: 'stars', earned: 25, level: 4, from: { value: 30, max: 200 }, final: levelProgress(455, LEVELS) })
  })

  it('wakes the new toy on a level-up', () => {
    const c = celebrationOf(result(0, [award('first', 100), award('clean', 50)]), LEVELS)
    expect(c).toMatchObject({ kind: 'level-up', earned: 150, level: 2, toy: level(2), from: { value: 0, max: 100 } })
    expect(c.final).toEqual({ bar: { value: 50, max: 150 }, next: level(3), toGo: 100 })
  })

  it('names only the highest toy on a double level-up', () => {
    const c = celebrationOf(result(90, [award('first', 150), award('clean', 50), award('faster', 25), award('faster', 25)]), LEVELS)
    expect(c).toMatchObject({ kind: 'level-up', earned: 250, level: 3, toy: level(3) })
  })

  it('reaching level 8 ends with no bar', () => {
    const c = celebrationOf(result(1550, [award('first', 100)]), LEVELS)
    expect(c).toMatchObject({ kind: 'level-up', level: 8, toy: level(8), final: null })
    expect(celebrationOf(result(1700, [award('clean', 50)]), LEVELS)).toMatchObject({ kind: 'stars', final: null })
  })

  it('shows each award line as the count passes it', () => {
    expect(awardSteps(result(0, [award('first', 100), award('clean', 50)]))).toEqual([100, 150])
  })
})
