import { describe, expect, it, vi } from 'vitest'
import { ActiveTimer, formatDuration } from './activeTimer'

function setup(initial = 0, send = vi.fn(async (_seconds: number) => {})) {
  let now = 0
  const timer = new ActiveTimer({ now: () => now, send }, initial)
  const wait = (ms: number) => {
    for (let t = 0; t < ms; t += 1000) {
      now += Math.min(1000, ms - t)
      timer.poll()
    }
  }
  return { timer, send, wait }
}

describe('formatDuration', () => {
  it('shows m:ss, and h:mm:ss past one hour', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(768)).toBe('12:48')
    expect(formatDuration(3768)).toBe('1:02:48')
  })
})

describe('ActiveTimer', () => {
  it('counts only while running and in front, idle time included', () => {
    const { timer, wait } = setup(10)
    timer.setFront(true)
    wait(5000)
    expect(timer.seconds).toBe(10)
    timer.setRunning(true)
    wait(5000)
    expect(timer.seconds).toBe(15)
    timer.setFront(false)
    wait(60_000)
    expect(timer.seconds).toBe(15)
    timer.setFront(true)
    wait(2000)
    expect(timer.seconds).toBe(17)
  })

  it('saves every 15 s and when it pauses', () => {
    const { timer, send, wait } = setup()
    timer.setRunning(true)
    timer.setFront(true)
    wait(15_000)
    expect(send).toHaveBeenLastCalledWith(15)
    wait(4000)
    timer.setFront(false)
    expect(send).toHaveBeenLastCalledWith(4)
    expect(send).toHaveBeenCalledTimes(2)
  })

  it('keeps the seconds of a failed save for the next one', async () => {
    const send = vi.fn(async (_seconds: number) => {})
    send.mockRejectedValueOnce(new Error('offline'))
    const { timer, wait } = setup(0, send)
    timer.setRunning(true)
    timer.setFront(true)
    wait(15_000)
    await Promise.resolve()
    await Promise.resolve()
    wait(15_000)
    expect(send).toHaveBeenLastCalledWith(30)
  })

  it('hands seconds to an action save and shows the server time plus what is unsent', () => {
    const { timer, wait } = setup(100)
    timer.setRunning(true)
    timer.setFront(true)
    wait(6500)
    expect(timer.take()).toBe(6)
    wait(1500)
    timer.sync(105) // the server capped the save
    expect(timer.seconds).toBe(107)
    timer.reset(0)
    expect(timer.seconds).toBe(0)
  })
})
