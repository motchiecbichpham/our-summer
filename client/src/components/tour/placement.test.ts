import { describe, expect, it } from 'vitest'
import { placeBubble } from './placement'

const bubble = { width: 340, height: 160 }
const desktop = { width: 1440, height: 900 }

describe('placeBubble', () => {
  it('goes below the target when it fits, centred under it', () => {
    const p = placeBubble({ top: 200, left: 500, width: 400, height: 40 }, bubble, desktop)
    expect(p.side).toBe('below')
    expect(p.top).toBe(200 + 40 + 8 + 12)
    expect(p.left).toBe(700 - 170)
    expect(p.arrowLeft).toBe(170)
  })

  it('goes above when there is no room below', () => {
    const p = placeBubble({ top: 760, left: 500, width: 400, height: 40 }, bubble, desktop)
    expect(p.side).toBe('above')
    expect(p.top).toBe(760 - 8 - 12 - 160)
  })

  it('sits at the bottom, centred, when neither fits', () => {
    const p = placeBubble({ top: 60, left: 100, width: 800, height: 760 }, bubble, desktop)
    expect(p).toEqual({ side: 'bottom', top: 900 - 12 - 160, left: (1440 - 340) / 2, arrowLeft: 170 })
  })

  it('stays inside a 375px screen and points the arrow at the target', () => {
    const phone = { width: 375, height: 667 }
    const p = placeBubble({ top: 20, left: 330, width: 36, height: 36 }, { width: 351, height: 170 }, phone)
    expect(p.side).toBe('below')
    expect(p.left).toBe(12)
    expect(p.left + 351).toBeLessThanOrEqual(375 - 12)
    // The target's centre (348) is near the edge: the arrow stays 20px in from the bubble's corner.
    expect(p.arrowLeft).toBe(351 - 20)
  })
})
