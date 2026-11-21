import { describe, expect, it } from 'vitest'
import { type Fact } from '../types/simulation.js'
import { errorFacts, factKey, isDone } from './check.js'

const end = (device: string, anchor: string | null = null, instance = 1) => ({ device, instance, anchor })
const start: Fact[] = [{ action: 'attach', subject: end('led'), target: end('panel', 'slot-led') }]
const goal: Fact[] = [
  { action: 'attach', subject: end('led'), target: end('robot', 'spot-top') },
  { action: 'push', subject: end('robot', 'power') },
]

describe('check', () => {
  it('keys facts by meaning, treating a missing anchor as null', () => {
    expect(factKey({ action: 'push', subject: { device: 'a', instance: 1, anchor: null } })).toBe(
      factKey({ action: 'push', subject: end('a') }),
    )
    expect(factKey(goal[0] as Fact)).not.toBe(factKey(start[0] as Fact))
  })

  it('finds the facts that are neither start nor goal', () => {
    const wrong: Fact = { action: 'attach', subject: end('led'), target: end('robot', 'spot-left') }
    expect(errorFacts([...start, wrong], start, goal)).toEqual([wrong])
    expect(errorFacts(start, start, goal)).toEqual([])
  })

  it('is done with every goal fact and no error, start facts allowed', () => {
    expect(isDone(goal, start, goal)).toBe(true)
    expect(isDone([...goal, ...start], start, goal)).toBe(true)
    expect(isDone(goal.slice(0, 1), start, goal)).toBe(false)
    const extra: Fact = { action: 'push', subject: end('robot', 'reset') }
    expect(isDone([...goal, extra], start, goal)).toBe(false)
    expect(isDone([], [], [])).toBe(false)
  })
})
