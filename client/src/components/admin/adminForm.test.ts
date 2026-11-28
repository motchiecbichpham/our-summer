import { describe, expect, it } from 'vitest'
import { type AdminCaseStudy, type AdminExperiment } from '../../api/types'
import { draftInput, emptyDraft, recordDraft, type ExperimentDraft } from './adminForm'

const experiment: AdminExperiment = {
  slug: 'mini-volcano',
  status: 'published',
  name: 'Mini volcano',
  shortDescription: 'Baking soda meets vinegar.',
  phenomenon: 'Fizz',
  coverImageAlt: 'A foaming bottle',
  topic: 'acid_base',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 15,
  needsAdult: true,
  translations: { fr: { name: 'Mini volcan' }, vi: { phenomenon: 'Sủi bọt' } },
  materials: [
    { material: 'vinegar', quantity: null, unit: null, amount: null },
    { material: 'baking-soda', quantity: 2, unit: 'tbsp', amount: 'heaped', translations: { fr: { amount: 'bombées' } } },
  ],
  steps: [{ text: 'Pour', translations: { vi: { text: 'Rót' } } }],
  safety: [],
  practice: { items: [], start: [], goal: [], reactions: [] },
  coverImageUrl: null,
  updatedAt: '2026-11-24T00:00:00.000Z',
}

const caseStudy: AdminCaseStudy = {
  slug: 'study-room',
  status: 'draft',
  name: 'Study room',
  shortDescription: 'Too hot to study.',
  storySetting: 'Hanoi',
  storyProblem: 'Heat',
  storyStakes: 'Exams',
  realWorldNote: null,
  mission: 'Cool it',
  coverImageAlt: 'A desk',
  locationName: 'Hanoi',
  countryCode: 'VN',
  domain: 'smart_home',
  ageGroup: 'secondary',
  difficulty: 2,
  estimatedMinutes: 40,
  kitSlug: null,
  outputImageUrl: null,
  outputImageAlt: null,
  translations: { vi: { location_name: 'Hà Nội' } },
  characters: [{ name: 'Lan', role: 'Student', description: null, avatar_url: null, translations: { fr: { role: 'Élève' } } }],
  devices: [{ device: 'dht11', quantity: 1, purpose: 'Reads the heat' }],
  practice: { start: [], goal: [] },
  coverImageUrl: null,
  updatedAt: '2026-11-24T00:00:00.000Z',
}

const without = <T extends { coverImageUrl: unknown; updatedAt: unknown; slug: unknown }>(record: T) => {
  const { coverImageUrl: _c, updatedAt: _u, slug: _s, ...fields } = record
  return fields
}

describe('admin form', () => {
  it('turns an experiment into a draft and back, unchanged', () => {
    const result = draftInput(recordDraft('experiments', experiment))
    expect(result).toEqual({ ok: true, input: without(experiment) })
  })

  it('turns a case study into a draft and back, unchanged', () => {
    const result = draftInput(recordDraft('case-studies', caseStudy))
    expect(result).toEqual({ ok: true, input: without(caseStudy) })
  })

  it('holds each translated text in the three languages', () => {
    const draft = recordDraft('experiments', experiment)
    expect(draft.name).toEqual({ en: 'Mini volcano', fr: 'Mini volcan', vi: '' })
    expect(draft.materials[1]).toMatchObject({ quantity: '2', unit: 'tbsp', amount: { en: 'heaped', fr: 'bombées', vi: '' } })
    expect(draft.steps[0].text).toEqual({ en: 'Pour', fr: '', vi: 'Rót' })
  })

  it('leaves out empty translations', () => {
    const draft = recordDraft('experiments', experiment)
    const cleared: ExperimentDraft = { ...draft, name: { ...draft.name, fr: '  ' }, phenomenon: { ...draft.phenomenon, vi: '' } }
    const result = draftInput(cleared)
    expect(result.ok && result.input.translations).toEqual({})
  })

  it('reads a quantity with a decimal comma, and needs a unit with it', () => {
    const draft = recordDraft('experiments', experiment)
    const half = { ...draft, materials: [{ ...draft.materials[1], quantity: '0,5' }] }
    const ok = draftInput(half)
    expect(ok.ok && ok.input.materials[0]).toMatchObject({ quantity: 0.5, unit: 'tbsp' })

    const noUnit = draftInput({ ...draft, materials: [{ ...draft.materials[1], unit: '' as const }] })
    expect(noUnit).toEqual({ ok: false, field: 'materials[0].quantity', error: 'admin.error.quantityUnit' })

    const zero = draftInput({ ...draft, materials: [{ ...draft.materials[1], quantity: '0' }] })
    expect(zero).toEqual({ ok: false, field: 'materials[0].quantity', error: 'admin.error.quantity' })
  })

  it('names a field that is not a whole number, and practice that is not a JSON object', () => {
    const draft = recordDraft('case-studies', caseStudy)
    expect(draftInput({ ...draft, estimatedMinutes: '1.5' })).toEqual({
      ok: false,
      field: 'estimatedMinutes',
      error: 'admin.error.number',
    })
    expect(draftInput({ ...draft, practice: '[]' })).toEqual({ ok: false, field: 'practice', error: 'admin.error.jsonObject' })
    expect(draftInput({ ...draft, practice: '{' })).toEqual({ ok: false, field: 'practice', error: 'admin.error.json' })
  })

  it('starts a new experiment as a draft with one empty step', () => {
    const draft = emptyDraft('experiments')
    expect(draft).toMatchObject({ status: 'draft', materials: [], safety: [] })
    expect(draft.steps).toHaveLength(1)
  })
})
