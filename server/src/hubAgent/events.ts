// Draft notifications for the SSE stream, keyed by draft id. In memory only: the database is the source of truth,
// so a reload or a dropped stream loses nothing but the step list.
import { EventEmitter } from 'node:events'
import { type HubDraftEvent } from '../types/hubDraft.js'

const emitter = new EventEmitter()
emitter.setMaxListeners(0)

export function emitDraftEvent(id: string, event: Exclude<HubDraftEvent, { type: 'snapshot' }>): void {
  emitter.emit(id, event)
}

/** Calls `listener` for each event of the draft until the returned function is called. */
export function onDraftEvent(id: string, listener: (event: HubDraftEvent) => void): () => void {
  emitter.on(id, listener)
  return () => emitter.off(id, listener)
}
