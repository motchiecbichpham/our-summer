import { describe, expect, it } from 'vitest'
import {
  emptyQuery,
  filterCount,
  hasSearchOrFilters,
  parseListQuery,
  toSearch,
  toggleFilter,
  withChanges,
} from './caseStudyQuery'

const parse = (search: string) => parseListQuery(new URLSearchParams(search))

describe('parseListQuery', () => {
  it('reads every param', () => {
    expect(parse('?q=%20water%20&age=secondary,primary&difficulty=2,1&device=speaker,gas-sensor&page=3')).toEqual({
      q: 'water',
      ages: ['primary', 'secondary'],
      difficulties: [1, 2],
      slugs: ['speaker', 'gas-sensor'],
      page: 3,
    })
  })

  it('drops unknown values, duplicates and an invalid page', () => {
    expect(parse('?age=adult,secondary,secondary&difficulty=7,1.5,3&device=Bad Slug,gas-sensor&page=abc')).toEqual({
      q: '',
      ages: ['secondary'],
      difficulties: [3],
      slugs: ['gas-sensor'],
      page: 1,
    })
  })

  it('caps the search text at 100 characters', () => {
    expect(parse(`?q=${'x'.repeat(150)}`).q).toHaveLength(100)
  })
})

describe('toSearch', () => {
  it('is empty for the plain list', () => {
    expect(toSearch(emptyQuery)).toBe('')
  })

  it('writes params in a fixed order with readable commas, and leaves out page 1', () => {
    expect(
      toSearch({ q: 'hot water', ages: ['high_school', 'primary'], difficulties: [3, 1], slugs: ['gas-sensor'], page: 1 }),
    ).toBe('?q=hot%20water&age=primary,high_school&difficulty=1,3&device=gas-sensor')
    expect(toSearch({ ...emptyQuery, page: 2 })).toBe('?page=2')
  })

  it('encodes commas and ampersands in the search text', () => {
    expect(toSearch({ ...emptyQuery, q: 'a,b&c' })).toBe('?q=a%2Cb%26c')
    expect(parse(toSearch({ ...emptyQuery, q: 'a,b&c' })).q).toBe('a,b&c')
  })

  it('round-trips through parseListQuery', () => {
    const search = '?q=n%C6%B0%E1%BB%9Bc&age=secondary&difficulty=1,2&device=speaker,gas-sensor&page=2'
    expect(toSearch(parse(search))).toBe(search)
  })

  it('turns a messy URL into the canonical one', () => {
    expect(toSearch(parse('?page=1&difficulty=7,2&age=secondary&q=+pump+'))).toBe(
      '?q=pump&age=secondary&difficulty=2',
    )
  })
})

describe('changes', () => {
  const onPage3 = { ...emptyQuery, page: 3 }

  it('goes back to page 1 on any search or filter change', () => {
    expect(withChanges(onPage3, { q: 'water' }).page).toBe(1)
    expect(toggleFilter(onPage3, 'difficulties', '1').page).toBe(1)
  })

  it('keeps an explicit page change', () => {
    expect(withChanges(onPage3, { page: 4 }).page).toBe(4)
  })

  it('toggles a value on and off', () => {
    const on = toggleFilter(emptyQuery, 'difficulties', '2')
    expect(on.difficulties).toEqual([2])
    expect(toggleFilter(on, 'difficulties', '2').difficulties).toEqual([])
    expect(toggleFilter(emptyQuery, 'slugs', 'gas-sensor').slugs).toEqual(['gas-sensor'])
  })

  it('counts filters and knows when anything is active', () => {
    const query = { ...emptyQuery, ages: ['primary' as const], slugs: ['gas-sensor', 'speaker'] }
    expect(filterCount(query)).toBe(3)
    expect(hasSearchOrFilters(emptyQuery)).toBe(false)
    expect(hasSearchOrFilters({ ...emptyQuery, q: 'x' })).toBe(true)
  })
})
