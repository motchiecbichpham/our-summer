// /api/admin/hub-drafts: Device Hub objects the design agent makes for an admin (see
// docs/superpowers/specs/2026-11-27-hub-agent-design-design.md).
import { request } from './admin'
import {
  type HubDraft,
  type HubDraftConfirmed,
  type HubDraftCreateInput,
  type HubDraftEvent,
  type HubDraftSummary,
} from './types'

const BASE = 'hub-drafts'

export const createHubDraft = (input: HubDraftCreateInput) => request<{ id: string }>('POST', BASE, input)

export const listHubDrafts = async (signal?: AbortSignal) =>
  (await request<{ items: HubDraftSummary[] }>('GET', BASE, undefined, signal)).items

export const getHubDraft = (id: string, signal?: AbortSignal) =>
  request<HubDraft>('GET', `${BASE}/${encodeURIComponent(id)}`, undefined, signal)

export const sendHubDraftComment = (id: string, comment: string) =>
  request<HubDraft>('POST', `${BASE}/${encodeURIComponent(id)}/feedback`, { comment })

export const retryHubDraft = (id: string) => request<HubDraft>('POST', `${BASE}/${encodeURIComponent(id)}/retry`)

export const confirmHubDraft = (id: string) =>
  request<HubDraftConfirmed>('POST', `${BASE}/${encodeURIComponent(id)}/confirm`)

export const discardHubDraft = (id: string) => request<void>('DELETE', `${BASE}/${encodeURIComponent(id)}`)

/** The constructor of an EventSource; tests pass a fake. */
export type EventSourceLike = {
  addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void
  close(): void
  onerror: ((event: Event) => void) | null
}
export type EventSourceFactory = (url: string) => EventSourceLike

const EVENT_TYPES = ['snapshot', 'progress', 'ready', 'failed'] as const

/**
 * Follows a draft's run over Server-Sent Events until it is ready or failed. `onError` fires when the stream drops;
 * the browser reconnects by itself and the next snapshot catches up. Returns a function that closes the stream.
 */
export function followHubDraft(
  id: string,
  onEvent: (event: HubDraftEvent) => void,
  onError: () => void = () => {},
  open: EventSourceFactory = (url) => new EventSource(url),
): () => void {
  const source = open(`/api/admin/${BASE}/${encodeURIComponent(id)}/events`)
  let closed = false
  const close = () => {
    if (closed) return
    closed = true
    source.close()
  }
  for (const type of EVENT_TYPES) {
    source.addEventListener(type, (message) => {
      if (closed) return
      let event: HubDraftEvent
      try {
        event = JSON.parse(message.data) as HubDraftEvent
      } catch {
        return
      }
      onEvent(event)
      const done =
        event.type === 'ready' || event.type === 'failed' || (event.type === 'snapshot' && event.draft.status !== 'designing')
      if (done) close()
    })
  }
  source.onerror = () => {
    if (!closed) onError()
  }
  return close
}
