// The 3D bench in the WebView (docs/specs/mobile-app.md, "3D"): the app owns the state and the rules, the scene only
// draws what it is sent and reports taps. Setup goes once per page load; on every `ready` (the first, and again after
// a lost WebGL context comes back) the scene gets the bench, the camera and the reactions already shown. An `error`,
// or no `ready` within SCENE_READY_TIMEOUT_MS of the page load, is final for this screen: the 2D bench takes over and
// later messages are ignored.
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import type WebView from 'react-native-webview'

import { BRIDGE_VERSION, type BenchView, type CameraView, type FromScene, type LabItem, type LabRef, type LabSpot, type ToScene } from '../../../shared'
import { originOf } from './sceneGuard'
import { buildSetup, type SceneSetup } from './sceneSetup'

export type SceneStatus = 'loading' | 'ready' | 'failed'

/** How long the page may take after it loads to say `ready`; after that the 2D bench takes over, as on `error`. */
export const SCENE_READY_TIMEOUT_MS = 12000

/** What the scene reads from the screen, through a ref so it always gets the latest. */
export type SceneLink = {
  view: () => BenchView
  /** The reactions to draw again, at their end state (`instant`). */
  replay: () => SceneCommand[]
  pick: (ref: LabRef) => void
  pickSpot: (spot: LabSpot) => void
}

type Body<M> = M extends ToScene ? Omit<M, 'v'> : never
export type SceneCommand = Body<ToScene>

export function useScene(items: LabItem[], link: RefObject<SceneLink>) {
  const origin = useMemo(() => originOf(process.env.EXPO_PUBLIC_API_URL), [])
  const webRef = useRef<WebView<object>>(null)
  const [status, setStatusState] = useState<SceneStatus>(origin ? 'loading' : 'failed')
  const statusRef = useRef(status)
  const setStatus = useCallback((next: SceneStatus) => {
    statusRef.current = next
    setStatusState(next)
  }, [])
  const [setup, setSetup] = useState<SceneSetup | null>(null)
  const [loads, setLoads] = useState(0)
  const camera = useRef<CameraView>('reset')
  const shownView = useRef<BenchView | null>(null)
  /** The latest probe: only its answer is handed on (a drag moves on faster than older answers come back). */
  const lastProbe = useRef<{ id: number; onKey: (key: string | null) => void }>({ id: 0, onKey: () => {} })

  const post = useCallback((message: SceneCommand) => {
    webRef.current?.postMessage(JSON.stringify({ v: BRIDGE_VERSION, ...message }))
  }, [])

  /** A drawing command: dropped unless the scene is ready (the embed drops them before `ready` too). */
  const send = useCallback(
    (message: SceneCommand) => {
      if (statusRef.current === 'ready') post(message)
    },
    [post],
  )

  useEffect(() => {
    if (!origin) return
    let live = true
    void buildSetup(items).then((built) => {
      if (live) setSetup(built)
    })
    return () => {
      live = false
    }
  }, [items, origin])

  // Each page load mounts the bench once it has its setup.
  useEffect(() => {
    if (loads > 0 && setup && statusRef.current !== 'failed') webRef.current?.postMessage(JSON.stringify(setup))
  }, [loads, setup])

  // A page that never says ready (a script that didn't load, a hung WebView, a newer bridge version) must not leave
  // the learner on "Loading 3D": the timer ends with ready, a failure or unmount.
  useEffect(() => {
    if (loads === 0 || status !== 'loading') return
    const timer = setTimeout(() => setStatus('failed'), SCENE_READY_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [loads, status, setStatus])

  const showBench = useCallback(
    (view: BenchView) => {
      if (statusRef.current !== 'ready' || shownView.current === view) return
      shownView.current = view
      post({ type: 'bench', bench: view })
    },
    [post],
  )

  const onMessage = useCallback(
    (message: FromScene) => {
      if (statusRef.current === 'failed') return
      switch (message.type) {
        case 'error':
          setStatus('failed')
          return
        case 'ready': {
          setStatus('ready')
          const view = link.current.view()
          shownView.current = view
          post({ type: 'bench', bench: view })
          post({ type: 'camera', view: camera.current })
          for (const effect of link.current.replay()) post(effect)
          return
        }
        case 'pick':
          if (statusRef.current === 'ready') link.current.pick(message.ref)
          return
        case 'pick-spot':
          if (statusRef.current === 'ready') link.current.pickSpot(message.spot)
          return
        case 'probe-result':
          if (message.id === lastProbe.current.id) lastProbe.current.onKey(message.key)
      }
    },
    [link, post, setStatus],
  )

  /** Asks the scene what is under a point of the WebView; `onKey` gets the answer, unless a newer probe was sent. */
  const probe = useCallback(
    (x: number, y: number, onKey: (key: string | null) => void) => {
      if (statusRef.current !== 'ready') return
      const id = lastProbe.current.id + 1
      lastProbe.current = { id, onKey }
      post({ type: 'probe', id, x, y })
    },
    [post],
  )

  const setCamera = useCallback(
    (view: CameraView) => {
      camera.current = view
      send({ type: 'camera', view })
    },
    [send],
  )

  return {
    origin,
    webRef,
    status,
    send,
    showBench,
    setCamera,
    probe,
    onMessage,
    onLoadEnd: useCallback(() => setLoads((n) => n + 1), []),
    fail: useCallback(() => setStatus('failed'), [setStatus]),
  }
}

export type SceneApi = ReturnType<typeof useScene>
