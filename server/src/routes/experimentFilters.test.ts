import { describe, expect, it } from 'vitest'
import { parseExperimentFilters } from './experimentFilters.js'

describe('parseExperimentFilters', () => {
  it('defaults to no search, no filters and English', () => {
    expect(parseExperimentFilters({})).toEqual({
      ok: true,
      filters: { q: null, ages: [], difficulties: [], materials: [], lang: 'en' },
    })
  })

  it('reads the material list and ignores the device param', () => {
    expect(
      parseExperimentFilters({ material: 'vinegar,baking-soda,vinegar', device: 'gas-sensor', difficulty: '2,1', lang: 'vi' }),
    ).toEqual({
      ok: true,
      filters: { q: null, ages: [], difficulties: [1, 2], materials: ['vinegar', 'baking-soda'], lang: 'vi' },
    })
  })

  it.each([
    ['q over 100 characters', { q: 'x'.repeat(101) }],
    ['an unknown age', { age: 'adult' }],
    ['difficulty 4', { difficulty: '4' }],
    ['an unknown lang', { lang: 'de' }],
    ['a bad material slug', { material: 'Baking Soda' }],
    ['a repeated material param', { material: ['vinegar', 'dish-soap'] }],
  ])('rejects %s', (_label, query) => {
    const result = parseExperimentFilters(query)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toEqual(expect.any(String))
  })

  it('names the material param in its error', () => {
    expect(parseExperimentFilters({ material: 'Bad Slug' })).toEqual({
      ok: false,
      error: expect.stringContaining('material'),
    })
  })
})
