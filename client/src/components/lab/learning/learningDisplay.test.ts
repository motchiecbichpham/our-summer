import { describe, expect, it } from 'vitest'
import { type LabGoal } from '../../../api/types'
import { daysUntil, lastGoalStep, type SkipStore, skippedToday, skipToday } from './learningDisplay'

const row = (step: number): LabGoal => ({ step, action: 'add', subject: 'vinegar', target: 'bottle-or-cup', instance: null, minUnits: 1, maxUnits: null })

describe('learning display helpers', () => {
  it('finds the last goal step, and none without goal rows', () => {
    expect(lastGoalStep([row(1), row(3), row(2)])).toBe(3)
    expect(lastGoalStep([])).toBeNull()
  })

  it('counts the days to the next check', () => {
    const now = new Date('2026-11-30T10:00:00Z')
    expect(daysUntil('2026-12-03T10:00:00Z', now)).toBe(3)
    expect(daysUntil('2026-12-07T10:00:00Z', now)).toBe(7)
    expect(daysUntil('2026-11-30T10:00:00Z', now)).toBe(1)
  })

  it('remembers a skip until the next local day, per lab and round', () => {
    const saved = new Map<string, string>()
    const store: SkipStore = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => void saved.set(k, v) }
    const today = new Date(2026, 10, 30, 9)
    skipToday('mini-volcano', 1, today, store)
    expect(skippedToday('mini-volcano', 1, new Date(2026, 10, 30, 23), store)).toBe(true)
    expect(skippedToday('mini-volcano', 1, new Date(2026, 11, 1, 0, 5), store)).toBe(false)
    expect(skippedToday('mini-volcano', 2, today, store)).toBe(false)
    expect(skippedToday('rainbow-milk', 1, today, store)).toBe(false)
  })

  it('shows the card again when storage is missing or broken', () => {
    const broken: SkipStore = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    const today = new Date(2026, 10, 30, 9)
    expect(() => skipToday('mini-volcano', 1, today, broken)).not.toThrow()
    expect(skippedToday('mini-volcano', 1, today, broken)).toBe(false)
    expect(skippedToday('mini-volcano', 1, today, null)).toBe(false)
  })
})
