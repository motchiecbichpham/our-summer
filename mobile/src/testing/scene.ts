// The test side of the WebView mock (__mocks__/react-native-webview.tsx): act as the 3D scene.
import * as webview from 'react-native-webview'
import type { WebViewProps } from 'react-native-webview/lib/WebView'

type SceneMock = {
  props: () => WebViewProps | null
  posted: () => unknown[]
  reloads: () => number
  load: () => void
  post: (data: string, url?: string) => void
  navigate: (url: string) => boolean
  reset: () => void
}

export const scene = (webview as unknown as { __webview: SceneMock }).__webview

/** What the app sent the scene, of one type. */
export const sentOf = <T extends { type: string }>(type: T['type']): T[] =>
  scene.posted().filter((m): m is T => typeof m === 'object' && m !== null && (m as { type?: unknown }).type === type)

export const fromScene = (message: object) => scene.post(JSON.stringify({ v: 1, ...message }))
