// Stand-in for react-native-webview in tests (Jest picks up a root `__mocks__` file for a package by itself). It renders
// a plain View and keeps the latest props, so a test can act as the 3D scene: load the page, post bridge messages to
// the app (`onMessage`) and read what the app sent (`postMessage`). See src/testing/scene.ts.
import { forwardRef, useImperativeHandle, type Ref } from 'react'
import { View } from 'react-native'
import type { WebViewProps } from 'react-native-webview/lib/WebView'
import type { ShouldStartLoadRequest, WebViewMessageEvent } from 'react-native-webview/lib/WebViewTypes'

type Handle = { postMessage: (message: string) => void; injectJavaScript: (script: string) => void; reload: () => void }

const state: { props: WebViewProps | null; posted: string[]; reloads: number } = { props: null, posted: [], reloads: 0 }

const pageUrl = () => {
  const source = state.props?.source
  return source && 'uri' in source ? (source.uri ?? '') : ''
}

export const __webview = {
  /** The props of the WebView on screen, or null when none is. */
  props: () => state.props,
  /** The messages the app sent to the scene, parsed. */
  posted: (): unknown[] => state.posted.map((m) => JSON.parse(m) as unknown),
  reloads: () => state.reloads,
  /** The page finished loading. */
  load: () => state.props?.onLoadEnd?.({ nativeEvent: { url: pageUrl() } } as never),
  /** The scene posts `data`, from `url` (the embed page by default). */
  post: (data: string, url = pageUrl()) => state.props?.onMessage?.({ nativeEvent: { data, url } } as WebViewMessageEvent),
  /** Asks the WebView whether it may go to `url`. */
  navigate: (url: string) => state.props?.onShouldStartLoadWithRequest?.({ url } as ShouldStartLoadRequest) ?? true,
  reset: () => {
    state.props = null
    state.posted = []
    state.reloads = 0
  },
}

function WebViewMock(props: WebViewProps, ref: Ref<Handle>) {
  state.props = props
  useImperativeHandle(ref, () => ({
    postMessage: (message: string) => {
      state.posted.push(message)
    },
    injectJavaScript: () => {},
    reload: () => {
      state.reloads += 1
    },
  }))
  return <View testID={props.testID} />
}

export const WebView = forwardRef(WebViewMock)
export default WebView
