import { useEffect, useRef, useState } from 'react'
import { type RecapCaption } from '../../../api/types'
import { parseVtt } from './recapTimeline'

export type MediaStatus = 'loading' | 'ready' | 'error'

/**
 * The recap's audio element and captions: loads both, starts playing once both are in, then follows the audio's
 * time while it plays (every frame, so a stop is caught on time). At `stopAt` it pauses there and calls `onStop`.
 */
export function useRecapMedia(captionsUrl: string, startAt: number, stopAt: number | null, onStop: () => void) {
  const audio = useRef<HTMLAudioElement>(null)
  const [captions, setCaptions] = useState<RecapCaption[] | null>(null)
  const [audioReady, setAudioReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(startAt)
  const [audioDuration, setAudioDuration] = useState<number | null>(null)
  const stopRef = useRef({ stopAt, onStop })
  useEffect(() => {
    stopRef.current = { stopAt, onStop }
  })

  useEffect(() => {
    const controller = new AbortController()
    fetch(captionsUrl, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Captions failed (${res.status})`)
        const parsed = parseVtt(await res.text())
        if (parsed.length === 0) throw new Error('No captions')
        setCaptions(parsed)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error('Could not load the recap captions', err)
        setFailed(true)
      })
    return () => controller.abort()
  }, [captionsUrl])

  useEffect(() => {
    if (!playing) return
    let frame = 0
    const step = () => {
      const el = audio.current
      if (!el) return
      const stop = stopRef.current
      if (stop.stopAt !== null && el.currentTime >= stop.stopAt) {
        el.pause()
        el.currentTime = stop.stopAt
        setTime(stop.stopAt)
        stop.onStop()
        return
      }
      setTime(el.currentTime)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const status: MediaStatus = failed ? 'error' : audioReady && captions ? 'ready' : 'loading'

  // The student pressed Watch: start as soon as the audio and captions are in.
  const started = useRef(false)
  useEffect(() => {
    if (status !== 'ready' || started.current) return
    started.current = true
    audio.current?.play().catch(() => {
      // Blocked autoplay leaves the recap paused: the play button starts it.
    })
  }, [status])

  const play = () => {
    audio.current?.play().catch((err: unknown) => {
      // Blocked autoplay leaves the recap paused: the play button starts it.
      if (!(err instanceof DOMException && err.name === 'NotAllowedError')) console.error(err)
    })
  }
  const pause = () => audio.current?.pause()
  const seek = (seconds: number) => {
    if (audio.current) audio.current.currentTime = seconds
    setTime(seconds)
  }

  /** Props for the `<audio>` element. */
  const audioProps = {
    ref: audio,
    preload: 'auto' as const,
    onLoadedMetadata: () => {
      const el = audio.current
      if (!el) return
      if (Number.isFinite(el.duration)) setAudioDuration(el.duration)
      el.currentTime = startAt
    },
    onCanPlay: () => setAudioReady(true),
    onError: () => setFailed(true),
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
  }

  return { status, captions: captions ?? [], playing, time, audioDuration, play, pause, seek, audioProps }
}
