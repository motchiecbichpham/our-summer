// The renderer-only lab bench for the mobile app's WebView (embed.html). No session, no API, no app chrome: it mounts
// three/lab/LabBench full-screen when the app sends `setup`, draws what the app sends, and reports taps. The bridge
// protocol is in ./bridge.ts.
import { type LabRef, type LabSpot } from '../api/types'
import { isSpot, parseRef } from '../components/lab/practice/labBench'
import type { LabBench } from '../three/lab/LabBench'
import { BRIDGE_VERSION, parseBridgeMessage, type FromScene, type ToScene } from './bridge'
import './embed.css'

declare global {
  interface Window {
    /** Injected by react-native-webview. */
    ReactNativeWebView?: { postMessage: (message: string) => void }
  }
}

type Setup = Extract<ToScene, { type: 'setup' }>

const post = (message: FromScene) => window.ReactNativeWebView?.postMessage(JSON.stringify(message))

const container = document.getElementById('bench') as HTMLElement
let bench: LabBench | null = null
/** The last bench view and camera, applied when a (re)mount finishes. */
let lastView: Extract<ToScene, { type: 'bench' }>['bench'] | null = null
let lastCamera: Extract<ToScene, { type: 'camera' }>['view'] | null = null
/** Counts mounts, so a slow older one is dropped. */
let mounting = 0

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'The 3D scene failed')

async function mount(setup: Setup) {
  const id = ++mounting
  bench?.dispose()
  bench = null
  try {
    // Its own lazy chunk, like the web app: three.js is not in this entry.
    const { LabBench } = await import('../three/lab/LabBench')
    if (id !== mounting) return
    const made = new LabBench(container, { reducedMotion: setup.reducedMotion, hubModels: setup.hubModels, roles: setup.roles })
    bench = made
    if (lastView) made.setState(lastView)
    if (lastCamera) made.setView(lastCamera, true)
    post({ v: BRIDGE_VERSION, type: 'ready' })
  } catch (err) {
    if (id === mounting) post({ v: BRIDGE_VERSION, type: 'error', message: errorText(err) })
  }
}

function handle(message: ToScene) {
  switch (message.type) {
    case 'setup':
      void mount(message)
      return
    case 'bench':
      lastView = message.bench
      bench?.setState(message.bench)
      return
    case 'camera':
      lastCamera = message.view
      bench?.setView(message.view)
      return
    case 'react':
      bench?.react(message.key, message.effect, message.strength, message.tint, message.instant)
      return
    case 'flash':
      bench?.flash(message.keys)
      return
    case 'stir':
      bench?.stir(message.key)
      return
    case 'clear':
      for (const key of message.keys) bench?.clearEffects(key)
      return
    case 'look':
      bench?.lookAt(message.key)
      return
    case 'effect':
      // It names no container (see bridge.ts); `react` plays reactions.
      return
  }
}

const TO_SCENE = new Set<string>(['setup', 'bench', 'camera', 'effect', 'react', 'flash', 'stir', 'clear', 'look'])

function receive(event: Event) {
  const data = (event as MessageEvent).data
  if (typeof data !== 'string') return
  const message = parseBridgeMessage(data)
  if (!message || !TO_SCENE.has(message.type)) return
  try {
    handle(message as ToScene)
  } catch (err) {
    post({ v: BRIDGE_VERSION, type: 'error', message: errorText(err) })
  }
}

// react-native-webview delivers injected messages on `window` (iOS) and on `document` (Android).
window.addEventListener('message', receive)
document.addEventListener('message', receive)

/** A tap on the bench: an item becomes `pick`, an empty spot `pick-spot`. */
container.addEventListener('click', (e) => {
  const key = bench?.pick(e.clientX, e.clientY)
  if (!key) return
  const message: FromScene = isSpot(key)
    ? { v: BRIDGE_VERSION, type: 'pick-spot', spot: key satisfies LabSpot }
    : { v: BRIDGE_VERSION, type: 'pick', ref: parseRef(key) satisfies LabRef }
  post(message)
})

// A failure outside a handler (a lost WebGL context, a render loop throw) still reaches the app.
window.addEventListener('error', (e) => post({ v: BRIDGE_VERSION, type: 'error', message: e.message || 'The 3D scene failed' }))
