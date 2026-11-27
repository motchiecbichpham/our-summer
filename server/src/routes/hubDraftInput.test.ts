import { describe, expect, it } from 'vitest'
import { parseDraftId, parseHubDraftComment, parseHubDraftCreate } from './hubDraftInput.js'

describe('hub draft input', () => {
  it('takes a shelf, a name and a description, trimmed', () => {
    expect(parseHubDraftCreate({ shelf: 'iot', name: ' DHT22 ', description: ' DHT22 on a breakout board ' })).toEqual({
      ok: true,
      value: { shelf: 'iot', name: 'DHT22', description: 'DHT22 on a breakout board' },
    })
    expect(parseHubDraftCreate({ shelf: 'lab', name: 'Baking soda', description: 'Sodium bicarbonate powder' }).ok).toBe(true)
  })

  it('names the field that is wrong', () => {
    expect(parseHubDraftCreate(null)).toMatchObject({ ok: false, field: 'body' })
    expect(parseHubDraftCreate({ shelf: 'kitchen', name: 'x', description: 'y' })).toMatchObject({ ok: false, field: 'shelf' })
    // The toy box is designed in chat (achievements spec), never through a draft.
    expect(parseHubDraftCreate({ shelf: 'toy', name: 'x', description: 'y' })).toMatchObject({ ok: false, field: 'shelf' })
    expect(parseHubDraftCreate({ shelf: 'iot', name: '   ', description: 'y' })).toMatchObject({ ok: false, field: 'name' })
    expect(parseHubDraftCreate({ shelf: 'iot', name: 'x'.repeat(61), description: 'y' })).toMatchObject({ ok: false, field: 'name' })
    expect(parseHubDraftCreate({ shelf: 'iot', name: 'x', description: 'y'.repeat(501) })).toMatchObject({
      ok: false,
      field: 'description',
    })
    expect(parseHubDraftCreate({ shelf: 'iot', name: 'x', description: 5 })).toMatchObject({ ok: false, field: 'description' })
  })

  it('counts characters, not UTF-16 units', () => {
    expect(parseHubDraftCreate({ shelf: 'lab', name: 'é'.repeat(60), description: '🧪'.repeat(500) }).ok).toBe(true)
  })

  it('takes a comment of 1 to 1000 characters', () => {
    expect(parseHubDraftComment({ comment: ' Make the grille finer ' })).toEqual({ ok: true, value: 'Make the grille finer' })
    expect(parseHubDraftComment({ comment: '' })).toMatchObject({ ok: false, field: 'comment' })
    expect(parseHubDraftComment({ comment: 'x'.repeat(1001) })).toMatchObject({ ok: false, field: 'comment' })
    expect(parseHubDraftComment([])).toMatchObject({ ok: false, field: 'body' })
  })

  it('reads a draft id only when it is a uuid', () => {
    expect(parseDraftId('0b6f3c1e-8f0a-4b8e-9b51-3f3c7a1d2e4f')).toBe('0b6f3c1e-8f0a-4b8e-9b51-3f3c7a1d2e4f')
    expect(parseDraftId('nope')).toBeNull()
    expect(parseDraftId(undefined)).toBeNull()
  })
})
