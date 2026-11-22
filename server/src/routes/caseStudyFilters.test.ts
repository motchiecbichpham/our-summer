import { describe, expect, it } from 'vitest'
import { escapeLike } from '../db/caseStudies.js'
import { parseCaseStudyFilters } from './caseStudyFilters.js'

describe('parseCaseStudyFilters', () => {
  it('defaults to no search, no filters and English', () => {
    expect(parseCaseStudyFilters({})).toEqual({
      ok: true,
      filters: { q: null, ages: [], difficulties: [], devices: [], lang: 'en' },
    })
  })

  it('trims q, and treats blank q as no search', () => {
    expect(parseCaseStudyFilters({ q: '  pump ' })).toMatchObject({ filters: { q: 'pump' } })
    expect(parseCaseStudyFilters({ q: '   ' })).toMatchObject({ filters: { q: null } })
  })

  it('reads comma lists, dropping blanks and duplicates', () => {
    const result = parseCaseStudyFilters({
      age: 'secondary,,primary,secondary',
      difficulty: '3,1',
      device: 'speaker,gas-sensor',
      lang: 'vi',
    })
    expect(result).toEqual({
      ok: true,
      filters: {
        q: null,
        ages: ['secondary', 'primary'],
        difficulties: [1, 3],
        devices: ['speaker', 'gas-sensor'],
        lang: 'vi',
      },
    })
  })

  it.each([
    ['q over 100 characters', { q: 'x'.repeat(101) }],
    ['q repeated', { q: ['a', 'b'] }],
    ['an unknown age group', { age: 'adult' }],
    ['difficulty 4', { difficulty: '4' }],
    ['difficulty 1.5', { difficulty: '1.5' }],
    ['a bad device slug', { device: 'Water Pump' }],
    ['too many devices', { device: Array.from({ length: 21 }, (_, i) => `d${i}`).join(',') }],
    ['an unknown language', { lang: 'de' }],
    ['a repeated list param', { age: ['primary', 'secondary'] }],
  ])('rejects %s', (_label, query) => {
    const result = parseCaseStudyFilters(query)
    expect(result.ok).toBe(false)
    expect(result).toHaveProperty('error')
  })

  it('accepts q of exactly 100 characters', () => {
    expect(parseCaseStudyFilters({ q: 'x'.repeat(100) }).ok).toBe(true)
  })
})

describe('escapeLike', () => {
  it('escapes %, _ and backslash so they match literally', () => {
    expect(escapeLike('100%')).toBe('100\\%')
    expect(escapeLike('a_b')).toBe('a\\_b')
    expect(escapeLike('c:\\d')).toBe('c:\\\\d')
    expect(escapeLike('plain')).toBe('plain')
  })
})
