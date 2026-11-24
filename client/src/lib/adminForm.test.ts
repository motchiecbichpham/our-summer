import { describe, expect, it } from 'vitest'
import { type AdminExperiment } from '../api/types'
import { en } from '../i18n/messages'
import { type Draft, draftInput, emptyDraft, FIELDS, fieldLabel, recordDraft } from './adminForm'

const experiment: AdminExperiment = {
  slug: 'mini-volcano',
  status: 'published',
  sortOrder: 1,
  name: 'Mini volcano',
  shortDescription: 'Baking soda meets vinegar.',
  phenomenon: 'Fizz',
  coverImageAlt: 'A foaming bottle',
  topic: 'acid_base',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 15,
  needsAdult: true,
  translations: { fr: { name: 'Mini volcan' } },
  materials: [{ material: 'vinegar', amount: null }],
  steps: [{ text: 'Pour' }],
  safety: [],
  practice: { items: [], start: [], goal: [], reactions: [] },
  coverImageUrl: null,
  updatedAt: '2026-11-24T00:00:00.000Z',
}

describe('admin form', () => {
  it('has a label message for every field', () => {
    const names = new Set([...FIELDS['case-studies'], ...FIELDS.experiments].map((f) => f.name))
    for (const name of [...names, 'cover']) expect(en).toHaveProperty(fieldLabel(name))
  })

  it('turns a record into a draft and back unchanged', () => {
    const result = draftInput('experiments', recordDraft('experiments', experiment))
    const { coverImageUrl: _url, updatedAt: _at, ...fields } = experiment
    expect(result).toEqual({ ok: true, input: fields })
  })

  it('stores an empty optional field as null, and starts a new record as a draft', () => {
    const draft: Draft = { ...emptyDraft('case-studies'), realWorldNote: '  ', kitSlug: '', estimatedMinutes: '10' }
    expect(draft.status).toBe('draft')
    const result = draftInput('case-studies', draft)
    expect(result.ok && result.input.realWorldNote).toBeNull()
    expect(result.ok && result.input.kitSlug).toBeNull()
    expect(result.ok && result.input.practice).toEqual({ start: [], goal: [] })
  })

  it('names the field that is not valid JSON or not a number', () => {
    const draft = recordDraft('experiments', experiment)
    expect(draftInput('experiments', { ...draft, steps: '[{' })).toEqual({ ok: false, field: 'steps', error: 'admin.error.json' })
    expect(draftInput('experiments', { ...draft, steps: '{}' })).toEqual({ ok: false, field: 'steps', error: 'admin.error.jsonList' })
    expect(draftInput('experiments', { ...draft, practice: '[]' })).toEqual({
      ok: false, field: 'practice', error: 'admin.error.jsonObject',
    })
    expect(draftInput('experiments', { ...draft, estimatedMinutes: '1.5' })).toEqual({
      ok: false, field: 'estimatedMinutes', error: 'admin.error.number',
    })
  })
})
