import { describe, expect, it } from 'vitest'
import { parsePagination } from './pagination.js'

describe('parsePagination', () => {
  it('uses defaults when nothing is given', () => {
    expect(parsePagination({})).toEqual({ ok: true, page: 1, pageSize: 12 })
  })

  it('reads valid values', () => {
    expect(parsePagination({ page: '3', pageSize: '48' })).toEqual({ ok: true, page: 3, pageSize: 48 })
    expect(parsePagination({ pageSize: '1' })).toEqual({ ok: true, page: 1, pageSize: 1 })
  })

  it.each(['0', '-1', 'abc', '1.5', '', ' 2', '1e2'])('rejects page=%j', (page) => {
    expect(parsePagination({ page })).toEqual({ ok: false, error: 'page must be an integer of 1 or more' })
  })

  it.each(['0', '49', 'abc', '-3', '2.0'])('rejects pageSize=%j', (pageSize) => {
    expect(parsePagination({ pageSize })).toEqual({
      ok: false,
      error: 'pageSize must be an integer from 1 to 48',
    })
  })

  it('rejects repeated parameters', () => {
    expect(parsePagination({ page: ['1', '2'] }).ok).toBe(false)
  })

  it('ignores unknown parameters', () => {
    expect(parsePagination({ sort: 'name' })).toEqual({ ok: true, page: 1, pageSize: 12 })
  })
})
