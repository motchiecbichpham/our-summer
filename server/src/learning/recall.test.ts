import { describe, expect, it } from 'vitest'
import { dueRound, firstDueAt, nextDueAt } from './recall.js'

const at = (iso: string) => new Date(iso)
const finished = at('2026-11-01T10:00:00Z')

describe('recall timing', () => {
  it('makes round 1 due a day after the first finish, not before', () => {
    const dueAt = firstDueAt(finished)
    expect(dueRound({ round: 0, dueAt }, at('2026-11-02T09:00:00Z'))).toBeNull()
    expect(dueRound({ round: 0, dueAt }, at('2026-11-02T10:00:00Z'))).toBe(1)
  })

  it('spaces the next rounds 3 days, then 7 days, after each check', () => {
    const checkedAt = at('2026-11-05T08:00:00Z')
    expect(nextDueAt(1, checkedAt)).toEqual(at('2026-11-08T08:00:00Z'))
    expect(nextDueAt(2, checkedAt)).toEqual(at('2026-11-12T08:00:00Z'))
  })

  it('has nothing after round 3', () => {
    expect(nextDueAt(3, at('2026-11-05T08:00:00Z'))).toBeNull()
    expect(dueRound({ round: 3, dueAt: finished }, at('2027-01-01T00:00:00Z'))).toBeNull()
  })

  it('keeps a due round due, however late', () => {
    expect(dueRound({ round: 1, dueAt: finished }, at('2027-06-01T00:00:00Z'))).toBe(2)
  })

  it('has no round without a due date', () => {
    expect(dueRound({ round: 0, dueAt: null }, at('2027-06-01T00:00:00Z'))).toBeNull()
  })
})
