import { describe, expect, it } from 'vitest'
import { baseDraft } from './hubDraft.fixture'
import { applyDraftEvent, canComment, checkComment, checkDraftRequest, draftView, stepStates } from './hubDraft'


describe('the Create popup checks', () => {
  it('needs a name of 1 to 60 characters and a description of 1 to 500', () => {
    expect(checkDraftRequest({ shelf: 'iot', name: 'DHT22', description: 'DHT22 on a breakout board' })).toEqual({})
    expect(checkDraftRequest({ shelf: 'iot', name: '  ', description: '' })).toEqual({
      name: 'hubDraft.errName',
      description: 'hubDraft.errDescription',
    })
    expect(checkDraftRequest({ shelf: 'lab', name: 'x'.repeat(61), description: 'y'.repeat(501) })).toEqual({
      name: 'hubDraft.errName',
      description: 'hubDraft.errDescription',
    })
    expect(checkDraftRequest({ shelf: 'lab', name: 'é'.repeat(60), description: '🧪'.repeat(500) })).toEqual({})
  })

  it('needs a comment of 1 to 1000 characters', () => {
    expect(checkComment('Make the grille finer')).toBeNull()
    expect(checkComment(' ')).toBe('hubDraft.errComment')
    expect(checkComment('x'.repeat(1001))).toBe('hubDraft.errComment')
  })
})

describe('following a design run', () => {
  it('takes comments when ready, or when the agent declined', () => {
    expect(canComment({ ...baseDraft, status: 'ready' })).toBe(true)
    expect(canComment({ ...baseDraft, status: 'failed', failure: 'agent' })).toBe(true)
    expect(canComment({ ...baseDraft, status: 'failed', failure: 'run' })).toBe(false)
    expect(canComment(baseDraft)).toBe(false)
  })

  it('moves through the steps, then ends with the new draft', () => {
    let view = draftView(baseDraft)
    expect(stepStates(view).map((s) => s.state)).toEqual(['todo', 'todo', 'todo', 'todo'])

    view = applyDraftEvent(view, { type: 'progress', step: 'researching', detail: 'https://example.com/dht22.pdf' })
    view = applyDraftEvent(view, { type: 'progress', step: 'rendering', detail: 'render.mjs' })
    expect(view.step).toEqual({ step: 'rendering', detail: 'render.mjs' })
    // Modelling is done once rendering has started, even without its own event.
    expect(stepStates(view).map((s) => s.state)).toEqual(['done', 'done', 'current', 'todo'])

    view = applyDraftEvent(view, { type: 'progress', step: 'modelling', detail: 'dht22.mjs' })
    expect(stepStates(view).map((s) => s.state)).toEqual(['done', 'current', 'done', 'todo'])

    const snapshot = applyDraftEvent(view, { type: 'snapshot', draft: { ...baseDraft, name: 'Renamed' } })
    expect(snapshot.draft.name).toBe('Renamed')
    expect(snapshot.step).toEqual(view.step)

    const ready = applyDraftEvent(view, { type: 'ready', draft: { ...baseDraft, status: 'ready' } })
    expect(ready).toEqual({ draft: { ...baseDraft, status: 'ready' }, step: null, seen: [] })
  })
})
