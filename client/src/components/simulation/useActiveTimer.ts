import { useCallback, useEffect, useState } from 'react'
import { ActiveTimer } from './activeTimer'

const inFront = () => document.visibilityState === 'visible' && document.hasFocus()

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
      timer.setRunning(false)
    }
  }, [timer])

  const refresh = useCallback(() => setSeconds(timer.seconds), [timer])
  return { timer, seconds, refresh }
}
