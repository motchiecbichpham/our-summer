import { useCallback, useEffect, useState } from 'react'
import { ActiveTimer } from './activeTimer'

/** The page is visible and its window has focus. Dialogs inside the page don't change this. */
const inFront = () => document.visibilityState === 'visible' && document.hasFocus()

/**
 * Counts the mission time while the page is in front (see `ActiveTimer`).
 * `send` posts the seconds (with `keepalive`); it may change between renders.
 * Saves on pause, every 15 s, and when the page unmounts.
 */
export function useActiveTimer(running: boolean, send: (seconds: number) => Promise<void>) {
  const [timer] = useState(() => new ActiveTimer({ now: () => performance.now(), send }))
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    timer.setSend(send)
  }, [timer, send])

  useEffect(() => {
    timer.setRunning(running)
  }, [timer, running])

  useEffect(() => {
    const update = () => {
      timer.setFront(inFront())
      setSeconds(timer.seconds)
    }
    update()
    const tick = window.setInterval(() => {
      // Focus can be lost without a blur event (e.g. into another window's iframe), so check each second.
      timer.setFront(inFront())
      timer.poll()
      setSeconds(timer.seconds)
    }, 1000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    window.addEventListener('blur', update)
    window.addEventListener('pagehide', update)
    return () => {
      window.clearInterval(tick)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('focus', update)
      window.removeEventListener('blur', update)
      window.removeEventListener('pagehide', update)
      // Leaving the page pauses the timer and saves what is left.
      timer.setRunning(false)
    }
  }, [timer])

  const refresh = useCallback(() => setSeconds(timer.seconds), [timer])
  return { timer, seconds, refresh }
}
