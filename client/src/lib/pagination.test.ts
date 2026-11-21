import { describe, expect, it } from 'vitest'
import { getPageItems, getShownRange, parsePageParam } from './pagination'

describe('getPageItems', () => {
  it.each([
    [1, 1, [1]],
    [1, 2, [1, 2]],
    [2, 2, [1, 2]],
    [1, 3, [1, 2, 3]],
    [2, 9, [1, 2, 3, 'gap', 9]],
    [5, 9, [1, 'gap', 4, 5, 6, 'gap', 9]],
    [9, 9, [1, 'gap', 8, 9]],
    [1, 9, [1, 2, 'gap', 9]],
    [3, 9, [1, 2, 3, 4, 'gap', 9]],
  ])('page %i of %i', (current, total, expected) => {
    expect(getPageItems(current, total)).toEqual(expected)
  })

  it('returns nothing when there are no pages', () => {
    expect(getPageItems(1, 0)).toEqual([])
  })
})

describe('parsePageParam', () => {
  it('treats a missing value as page 1', () => {
    expect(parsePageParam(null)).toBe(1)
  })

  it.each([
    ['1', 1],
    ['2', 2],
    ['40', 40],
  ])('reads %j', (value, expected) => {
    expect(parsePageParam(value)).toBe(expected)
  })

  it.each(['0', '-1', 'abc', '1.5', '', ' 2'])('rejects %j', (value) => {
    expect(parsePageParam(value)).toBeNull()
  })
})

describe('getShownRange', () => {
  it('covers a full page', () => {
    expect(getShownRange(2, 12, 104)).toEqual({ from: 13, to: 24 })
  })

  it('stops at the total on the last page', () => {
    expect(getShownRange(2, 12, 16)).toEqual({ from: 13, to: 16 })
  })
})
