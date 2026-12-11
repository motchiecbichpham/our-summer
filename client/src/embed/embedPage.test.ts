import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isBenignWindowError, RESTORE_WAIT_MS, themeFromSearch, watchContextLoss } from './embedPage'

describe('the embed theme', () => {
  it('takes light or dark from the theme param', () => {
    expect(themeFromSearch('?theme=dark')).toBe('dark')
    expect(themeFromSearch('?theme=light')).toBe('light')
    expect(themeFromSearch('?x=1&theme=dark')).toBe('dark')
  })

  it('defaults to light for a missing or unknown theme', () => {
    for (const search of ['', '?', '?theme=', '?theme=Dark', '?theme=blue', '?theme=dark%20']) {
      expect(themeFromSearch(search)).toBe('light')
    }
  })
})

describe('a lost WebGL context', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const lose = (canvas: EventTarget) => {
    const event = new Event('webglcontextlost', { cancelable: true })
    canvas.dispatchEvent(event)
    return event
  }

  it('keeps the context restorable and remounts when it comes back', () => {
    const canvas = new EventTarget()
    const restored = vi.fn()
    const gaveUp = vi.fn()
    watchContextLoss(canvas, { restored, gaveUp })

    expect(lose(canvas).defaultPrevented).toBe(true)
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    vi.advanceTimersByTime(RESTORE_WAIT_MS * 2)

    expect(restored).toHaveBeenCalledTimes(1)
    expect(gaveUp).not.toHaveBeenCalled()
  })

  it('gives up when no restore arrives in time', () => {
    const canvas = new EventTarget()
    const restored = vi.fn()
    const gaveUp = vi.fn()
    watchContextLoss(canvas, { restored, gaveUp })

    lose(canvas)
    vi.advanceTimersByTime(RESTORE_WAIT_MS - 1)
    expect(gaveUp).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(gaveUp).toHaveBeenCalledTimes(1)
    expect(restored).not.toHaveBeenCalled()
  })

  it('stops listening once unwatched', () => {
    const canvas = new EventTarget()
    const restored = vi.fn()
    const gaveUp = vi.fn()
    const unwatch = watchContextLoss(canvas, { restored, gaveUp })

    lose(canvas)
    unwatch()
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    vi.advanceTimersByTime(RESTORE_WAIT_MS)

    expect(restored).not.toHaveBeenCalled()
    expect(gaveUp).not.toHaveBeenCalled()
  })
})

describe('a window error', () => {
  it('ignores the ResizeObserver loop messages browsers report as errors', () => {
    expect(isBenignWindowError('ResizeObserver loop completed with undelivered notifications.')).toBe(true)
    expect(isBenignWindowError('ResizeObserver loop limit exceeded')).toBe(true)
  })

  it('keeps every other error, and an empty message, as a real failure', () => {
    for (const message of ['Uncaught TypeError: x is undefined', 'WebGL is not available', '', 'ResizeObserver is not defined']) {
      expect(isBenignWindowError(message)).toBe(false)
    }
  })
})
