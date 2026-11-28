import { describe, expect, it } from 'vitest'
import { emptyQuery } from '../../lib/listQuery'
import { experimentQueryCodec } from './experimentQuery'

const parse = (search: string) => experimentQueryCodec.parse(new URLSearchParams(search))

describe('experimentQueryCodec', () => {
  it('reads materials from the material param, not device', () => {
    expect(parse('?material=vinegar,baking-soda&device=gas-sensor')).toEqual({
      ...emptyQuery,
      slugs: ['vinegar', 'baking-soda'],
    })
  })

  it('drops bad values and an invalid page', () => {
    expect(parse('?age=adult,primary&difficulty=7,1&material=Bad Slug,dish-soap&page=abc')).toEqual({
      q: '',
      ages: ['primary'],
      difficulties: [1],
      slugs: ['dish-soap'],
      page: 1,
    })
  })

  it('writes params in the fixed order q, age, difficulty, material, page', () => {
    expect(
      experimentQueryCodec.toSearch({ q: 'vinegar', ages: ['primary'], difficulties: [1], slugs: ['baking-soda'], page: 2 }),
    ).toBe('?q=vinegar&age=primary&difficulty=1&material=baking-soda&page=2')
  })

  it('round-trips and canonicalises', () => {
    const search = '?q=gi%E1%BA%A5m&age=primary&difficulty=1,2&material=vinegar&page=2'
    expect(experimentQueryCodec.toSearch(parse(search))).toBe(search)
    expect(experimentQueryCodec.toSearch(parse('?page=1&material=salt&q=+salt+'))).toBe('?q=salt&material=salt')
  })
})
