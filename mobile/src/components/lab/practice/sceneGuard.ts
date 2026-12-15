// The WebView's guards (docs/specs/mobile-app.md, "3D"): the 3D bench is the renderer-only /embed.html of the API
// server, and nothing else. The WebView may load only that page, and the app reads only the bridge messages that page
// sends. Pure, so they are tested on their own.
import { parseBridgeMessage, type FromScene } from '../../../shared'

export const EMBED_PATH = '/embed.html'

/** `scheme://host[:port]`, lowercased, then the rest of the URL. Only http and https. */
const URL_PARTS = /^(https?:\/\/[^/?#]+)(.*)$/i
/** The embed page itself, with any query or fragment. */
const EMBED_REST = /^\/embed\.html(?:[?#].*)?$/

const FROM_SCENE = new Set<string>(['ready', 'pick', 'pick-spot', 'error', 'probe-result'] satisfies FromScene['type'][])

/** The origin of an address (the API's, a page's), or null when it isn't an http(s) URL. */
export function originOf(url: string | undefined): string | null {
  const parts = url ? URL_PARTS.exec(url) : null
  return parts ? parts[1].toLowerCase() : null
}

/** The mobile app is light-only, so the scene is too. */
export const embedUrl = (origin: string): string => `${origin}${EMBED_PATH}?theme=light`

/** Whether a navigation goes to the embed page of `origin` (every other one is blocked). */
export function isEmbedPage(url: string, origin: string): boolean {
  const parts = URL_PARTS.exec(url)
  return !!parts && parts[1].toLowerCase() === origin && EMBED_REST.test(parts[2])
}

/** A message from the scene: only from the embed page of `origin`, only a valid FromScene message; else null. */
export function sceneMessage(pageUrl: string | undefined, data: string, origin: string): FromScene | null {
  if (!pageUrl || !isEmbedPage(pageUrl, origin)) return null
  const message = parseBridgeMessage(data)
  return message && FROM_SCENE.has(message.type) ? (message as FromScene) : null
}
