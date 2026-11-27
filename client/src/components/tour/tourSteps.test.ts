import { describe, expect, it } from 'vitest'
import { pickTarget, TOUR_STEPS } from './tourSteps'

describe('tour steps', () => {
  it('are the four steps, in order', () => {
    expect(TOUR_STEPS.map((s) => s.id)).toEqual(['suggestion', 'stars', 'achievements', 'explore'])
  })

  it('pick a visible target, preferring the side bar item over the menu button', () => {
    const nav = { visible: true, variant: null }
    const menu = { visible: true, variant: 'menu' }
    const hidden = { visible: false, variant: null }
    // The top bar comes before the side bar in the page, so the menu button is listed first.
    expect(pickTarget([menu, nav, hidden])).toBe(1)
    // At 1024px and below the side bar is hidden and the drawer's copy is in a closed dialog.
    expect(pickTarget([menu, { ...nav, visible: false }, hidden])).toBe(0)
    expect(pickTarget([hidden])).toBe(-1)
    expect(pickTarget([])).toBe(-1)
  })
})
