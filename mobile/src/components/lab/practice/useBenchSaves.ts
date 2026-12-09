// The lab's time and saves, as the web's LabPractice: the shared BenchSync queue sends the bench one save at a time,
// a stale save (409) loads the server's progress, and a failed one waits for the next retry. Signing out sends what
// is pending first.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

import { ApiRequestError } from '../../../api/client'
import { fetchLabSession, saveBench, sendLabTick } from '../../../api/labPractice'
import { useI18n } from '../../../i18n/useI18n'
import { BenchSync, onBeforeSignOut, type BenchSaveResult, type BenchSyncHandlers, type LabFact, type LabProgress, type StarResult } from '../../../shared'
import { useActiveTimer } from '../../aiBasics/play/useActiveTimer'

const UNAUTHORIZED = 401
export const RETRY_MS = 5000

const NO_HANDLERS: BenchSyncHandlers = {
  save: () => Promise.reject(new Error('BenchSync is not ready')),
  getBench: () => [],
  onSaved: () => {},
  onConflict: () => {},
  onFailed: () => {},
}

/** A 401 already signed the app out (apiFetch); anything else means the save waits for a retry. */
const isOffline = (err: unknown) => !(err instanceof ApiRequestError && err.status === UNAUTHORIZED)

type SavesOptions = {
  slug: string
  initial: LabProgress
  /** The timer counts only while playing a real attempt (not a What if). */
  running: boolean
  benchRef: RefObject<LabFact[]>
  /** The server's progress wins (another device saved, or a restart). */
  onServer: (progress: LabProgress) => void
  /** After each save: the stars and whether it finished the attempt. */
  onSaved: (result: BenchSaveResult) => void
  setToast: (text: string) => void
}

export function useBenchSaves({ slug, initial, running, benchRef, onServer, onSaved, setToast }: SavesOptions) {
  const { t, lang } = useI18n()
  const [sync] = useState(() => new BenchSync(NO_HANDLERS, initial.benchVersion))
  const [progress, setProgress] = useState(initial)
  const [stars, setStars] = useState<StarResult | null>(null)
  const [offline, setOffline] = useState(false)
  const reloadRef = useRef<() => void>(() => {})

  const sendTime = useCallback(
    async (seconds: number) => {
      try {
        const result = await sendLabTick(slug, seconds)
        setOffline(false)
        if (sync.isBehind(result.benchVersion)) reloadRef.current()
      } catch (err) {
        if (isOffline(err)) setOffline(true)
        throw err
      }
    },
    [slug, sync],
  )
  const { timer, seconds, refresh } = useActiveTimer(running, sendTime)

  useLayoutEffect(() => {
    timer.reset(initial.activeSeconds)
    refresh()
  }, [timer, initial.activeSeconds, refresh])

  const applyServer = useCallback(
    (p: LabProgress) => {
      sync.reset(p.benchVersion)
      setProgress(p)
      timer.reset(p.activeSeconds)
      refresh()
      onServer(p)
    },
    [sync, timer, refresh, onServer],
  )

  useEffect(() => {
    reloadRef.current = () => {
      fetchLabSession(slug, lang)
        .then((s) => {
          if (s.progress.benchVersion === sync.version) return
          applyServer(s.progress)
          setToast(t('labPractice.reloaded'))
        })
        .catch(() => {
          // The next tick tries again.
        })
    }
  }, [slug, lang, sync, applyServer, setToast, t])

  useLayoutEffect(() => {
    sync.setHandlers({
      save: (body) => saveBench(slug, body, lang),
      getBench: () => benchRef.current,
      onSaved: (result) => {
        setProgress(result.progress)
        timer.sync(result.progress.activeSeconds)
        refresh()
        setOffline(false)
        if (result.stars) setStars(result.stars)
        onSaved(result)
      },
      onConflict: (fresh) => {
        applyServer(fresh)
        setToast(t('labPractice.reloaded'))
      },
      onFailed: (err) => {
        if (isOffline(err)) setOffline(true)
      },
    })
  }, [sync, slug, lang, timer, refresh, applyServer, onSaved, setToast, t, benchRef])

  useEffect(() => {
    if (!offline) return
    const every = setInterval(() => {
      if (sync.dirty) void sync.save()
    }, RETRY_MS)
    return () => clearInterval(every)
  }, [offline, sync])

  /** Records the time so far with the new bench and saves it. */
  const save = useCallback(() => {
    sync.record(timer.take())
    void sync.save()
  }, [sync, timer])

  /** Sends what is pending first (before a restart, or signing out). */
  const flush = useCallback(async () => {
    await timer.flush()
    await sync.save()
  }, [sync, timer])

  // Signing out sends the time and the bench still held here, while the token is valid (SessionProvider waits).
  useEffect(() => onBeforeSignOut(flush), [flush])

  return { progress, stars, setStars, offline, seconds, save, flush, applyServer }
}
