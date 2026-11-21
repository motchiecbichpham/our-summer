import { beforeEach, describe, expect, it } from 'vitest'
import { clear, hit, LIMITS, resetRateLimits, retryAfter } from './rateLimit.js'

describe('rate limits', () => {
  beforeEach(() => resetRateLimits())
  const t0 = 1_000_000

  it('allows up to the limit, then blocks until the window ends', () => {
    for (let i = 0; i < LIMITS.signInEmail.max; i++) {
      expect(retryAfter('signInEmail', 'a@b.co', t0)).toBe(0)
      hit('signInEmail', 'a@b.co', t0)
    }
    expect(retryAfter('signInEmail', 'a@b.co', t0)).toBe(15 * 60)
    expect(retryAfter('signInEmail', 'a@b.co', t0 + 14 * 60 * 1000)).toBe(60)
    expect(retryAfter('signInEmail', 'a@b.co', t0 + 15 * 60 * 1000)).toBe(0)
  })

  it('keeps keys and limits apart', () => {
    for (let i = 0; i < LIMITS.signInEmail.max; i++) hit('signInEmail', 'a@b.co', t0)
    expect(retryAfter('signInEmail', 'c@d.co', t0)).toBe(0)
    expect(retryAfter('signUpIp', 'a@b.co', t0)).toBe(0)
  })

  it('clear forgets the count', () => {
    for (let i = 0; i < LIMITS.signInEmail.max; i++) hit('signInEmail', 'a@b.co', t0)
    clear('signInEmail', 'a@b.co')
    expect(retryAfter('signInEmail', 'a@b.co', t0)).toBe(0)
  })
})
