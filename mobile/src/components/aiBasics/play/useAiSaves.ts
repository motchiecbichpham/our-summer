// The time and the saves of an AI lesson, as the web's AiPlay: the shared AiSync queue sends the state one save at a
// time, a stale save (409) loads the server's progress, and a failed one waits for the next retry.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

import { fetchAiSession, saveAiState, sendAiTick } from '../../../api/aiBasics'
import { ApiRequestError } from '../../../api/client'
import { useI18n } from '../../../i18n/useI18n'
import { AiSync, onBeforeSignOut, type AiProgress, type AiState, type AiSyncHandlers, type StarResult } from '../../../shared'
import { useActiveTimer } from './useActiveTimer'

const UNAUTHORIZED = 401
export const RETRY_MS = 5000

const NO_HANDLERS: AiSyncHandlers = {
  save: () => Promise.reject(new Error('AiSync is not ready')),
  getState: () => ({ mode: 'sort', placed: [] }),
  onSaved: () => {},
  onConflict: () => {},
  onFailed: () => {},
}

/** A 401 already signed the app out (apiFetch); anything else means the save waits for a retry. */
const isOffline = (err: unknown) => !(err instanceof ApiRequestError && err.status === UNAUTHORIZED)

type SavesOptions = {
  slug: string
  initial: AiProgress
  running: boolean
  stateRef: RefObject<AiState>
  /** The server's progress wins (another device saved, or a restart). */
  onServer: (progress: AiProgress) => void
  setToast: (text: string) => void
}

export function useAiSaves({ slug, initial, running, stateRef, onServer, setToast }: SavesOptions) {
  const { t, lang } = useI18n()
  const [sync] = useState(() => new AiSync(NO_HANDLERS, initial.stateVersion))
  const [progress, setProgress] = useState(initial)
  const [stars, setStars] = useState<StarResult | null>(null)
  const [offline, setOffline] = useState(false)
  const reloadRef = useRef<() => void>(() => {})

  const sendTime = useCallback(
    async (seconds: number) => {
      try {
        const result = await sendAiTick(slug, seconds)
        setOffline(false)
        if (sync.isBehind(result.stateVersion)) reloadRef.current()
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
    (p: AiProgress) => {
      sync.reset(p.stateVersion)
      setProgress(p)
      timer.reset(p.activeSeconds)
      refresh()
      onServer(p)
    },
    [sync, timer, refresh, onServer],
  )

  useEffect(() => {
    reloadRef.current = () => {
      fetchAiSession(slug, lang)
        .then((s) => {
          if (s.progress.stateVersion === sync.version) return
          applyServer(s.progress)
          setToast(t('ai.play.reloaded'))
        })
        .catch(() => {})
    }
  }, [slug, lang, sync, applyServer, setToast, t])

  useLayoutEffect(() => {
    sync.setHandlers({
      save: (body) => saveAiState(slug, body, lang),
      getState: () => stateRef.current,
      onSaved: (result) => {
        setProgress(result.progress)
        timer.sync(result.progress.activeSeconds)
        refresh()
        setOffline(false)
        if (result.stars) setStars(result.stars)
      },
      onConflict: (fresh) => {
        applyServer(fresh)
        setToast(t('ai.play.reloaded'))
      },
      onFailed: (err) => {
        if (isOffline(err)) setOffline(true)
      },
    })
  }, [sync, slug, lang, timer, refresh, applyServer, setToast, t, stateRef])

  useEffect(() => {
    if (!offline) return
    const every = setInterval(() => {
      if (sync.dirty) void sync.save()
    }, RETRY_MS)
    return () => clearInterval(every)
  }, [offline, sync])

  /** Records the time so far with the new state and saves it. */
  const save = useCallback(() => {
    sync.record(timer.take())
    void sync.save()
  }, [sync, timer])

  /** Sends what is pending first (before a restart). */
  const flush = useCallback(async () => {
    await timer.flush()
    await sync.save()
  }, [sync, timer])

  // Signing out sends the time and the state still held here, while the token is valid (SessionProvider waits).
  useEffect(() => onBeforeSignOut(flush), [flush])

  return { progress, stars, setStars, offline, seconds, save, flush, applyServer }
}
