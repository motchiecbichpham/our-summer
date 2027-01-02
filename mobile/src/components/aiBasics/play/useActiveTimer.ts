// The app's adapter for the shared ActiveTimer (client/src/components/simulation/activeTimer.ts): it counts while
// `running` and the app is in the foreground (AppState), ticks once a second, and sends time every 15 s.
import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'

import { ActiveTimer } from '../../../shared'

const TICK_MS = 1000

const inFront = () => AppState.currentState === 'active' || AppState.currentState === null

export function useActiveTimer(running: boolean, send: (seconds: number) => Promise<void>) {
  // The React Compiler takes `timer.seconds` for plain state and makes a new `refresh` each second, and its callers then
  // reset the clock: it never moves on.
  'use no memo'

  const [timer] = useState(() => new ActiveTimer({ now: () => Date.now(), send }))
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    timer.setSend(send)
  }, [timer, send])

  useEffect(() => {
    timer.setRunning(running)
  }, [timer, running])

  useEffect(() => {
    timer.setFront(inFront())
    setSeconds(timer.seconds)
    const tick = setInterval(() => {
      timer.poll()
      setSeconds(timer.seconds)
    }, TICK_MS)
    const sub = AppState.addEventListener('change', () => {
      timer.setFront(inFront())
      setSeconds(timer.seconds)
    })
    return () => {
      clearInterval(tick)
      sub.remove()
      timer.setRunning(false)
    }
  }, [timer])

  const refresh = useCallback(() => setSeconds(timer.seconds), [timer])
  return { timer, seconds, refresh }
}
