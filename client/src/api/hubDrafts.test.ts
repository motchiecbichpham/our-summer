import { describe, expect, it } from 'vitest'
import { baseDraft } from '../components/hub/hubDraft.fixture'
import { followHubDraft, type EventSourceLike } from './hubDrafts'
import { type HubDraftEvent } from './types'

/** An EventSource the test drives by hand. */
class FakeEventSource implements EventSourceLike {
  static last: FakeEventSource | null = null
  readonly listeners = new Map<string, ((event: MessageEvent<string>) => void)[]>()
  onerror: ((event: Event) => void) | null = null
  closed = false
  readonly url: string

  constructor(url: string) {
    this.url = url
    FakeEventSource.last = this
  }

  addEventListener(type: string, listener: (event: MessageEvent<string>) => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
  }

  close() {
    this.closed = true
  }

  send(event: HubDraftEvent) {
    for (const listener of this.listeners.get(event.type) ?? []) {
      listener({ data: JSON.stringify(event) } as MessageEvent<string>)
    }
  }
}

const follow = () => {
  const events: HubDraftEvent[] = []
  let errors = 0
  const close = followHubDraft(
    baseDraft.id,
    (event) => events.push(event),
    () => errors++,
    (url) => new FakeEventSource(url),
  )
  const source = FakeEventSource.last!
  return { events, errors: () => errors, close, source }
}

describe('followHubDraft', () => {
  it('opens the draft’s event stream and passes each event on until the run ends', () => {
    const { events, source } = follow()
    expect(source.url).toBe(`/api/admin/hub-drafts/${baseDraft.id}/events`)
    source.send({ type: 'snapshot', draft: baseDraft })
    source.send({ type: 'progress', step: 'modelling', detail: 'dht22.mjs' })
    expect(source.closed).toBe(false)
    source.send({ type: 'ready', draft: { ...baseDraft, status: 'ready' } })
    expect(source.closed).toBe(true)
    source.send({ type: 'progress', step: 'checking', detail: 'late' })
    expect(events.map((e) => e.type)).toEqual(['snapshot', 'progress', 'ready'])
  })

  it('closes on a snapshot of a draft that is no longer designing', () => {
    const { events, source } = follow()
    source.send({ type: 'snapshot', draft: { ...baseDraft, status: 'failed', failure: 'run', error: 'x' } })
    expect(source.closed).toBe(true)
    expect(events).toHaveLength(1)
  })

  it('reports a dropped stream, and closes when asked', () => {
    const { errors, close, source } = follow()
    source.onerror?.(new Event('error'))
    expect(errors()).toBe(1)
    close()
    expect(source.closed).toBe(true)
    source.onerror?.(new Event('error'))
    expect(errors()).toBe(1)
  })
})
