import { describe, expect, it } from 'vitest'
import { pastEndPage } from './usePagedList'

const page = (pageNo: number, total: number, items: number, totalPages = Math.ceil(total / 12)) => ({
  status: 'loaded' as const,
  data: { items: Array.from({ length: items }, (_, i) => i), page: pageNo, pageSize: 12, total, totalPages },
})

describe('pastEndPage (spec E-1)', () => {
  it('returns the last page when the page asked for is past the end', () => {
    expect(pastEndPage(page(99, 13, 0))).toBe(2)
  })

  it('returns null for a page with items, an empty list, or while loading', () => {
    expect(pastEndPage(page(1, 13, 12))).toBeNull()
    expect(pastEndPage(page(1, 0, 0))).toBeNull()
    expect(pastEndPage({ status: 'loading', previous: null })).toBeNull()
  })
})
