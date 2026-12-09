// The embed page's small helpers, kept apart from labBenchEmbed.ts so they can be tested without a browser.

export type EmbedTheme = 'light' | 'dark'

/** The theme from the page's `?theme=` param. The mobile app is light-only, so anything else is light. */
export function themeFromSearch(search: string): EmbedTheme {
  return new URLSearchParams(search).get('theme') === 'dark' ? 'dark' : 'light'
}

const BENIGN_WINDOW_ERROR = /ResizeObserver loop/

/**
 * A window `error` that is only a warning: Chromium (the Android WebView) reports "ResizeObserver loop completed with
 * undelivered notifications" as an error event, which must not end the 3D scene.
 */
export function isBenignWindowError(message: string): boolean {
  return BENIGN_WINDOW_ERROR.test(message)
}

/** How long a lost WebGL context may take to come back before the scene gives up. */
export const RESTORE_WAIT_MS = 3000

type ContextLossHandlers = {
  /** The context came back: draw the scene again. */
  restored: () => void
  /** It did not come back in time. */
  gaveUp: () => void
}

/**
 * Watches a canvas for a lost WebGL context (iOS often drops it when the app goes to the background). Calling
 * preventDefault keeps it restorable. Returns the unwatch function.
 */
export function watchContextLoss(canvas: EventTarget, handlers: ContextLossHandlers): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const lost = (event: Event) => {
    event.preventDefault()
    clearTimeout(timer)
    timer = setTimeout(handlers.gaveUp, RESTORE_WAIT_MS)
  }
  const restored = () => {
    clearTimeout(timer)
    handlers.restored()
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  return () => {
    clearTimeout(timer)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', restored)
  }
}
