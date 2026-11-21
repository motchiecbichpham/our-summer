export type PageItem = number | 'gap'

/**
 * Page numbers to show: first, last, current and one on each side, with 'gap' between
 * numbers that aren't next to each other. Example: (5, 9) → [1, 'gap', 4, 5, 6, 'gap', 9].
 */
export function getPageItems(current: number, totalPages: number): PageItem[] {
  if (totalPages < 1) return []
  const pages = new Set([1, totalPages, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)

  const items: PageItem[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push('gap')
    items.push(p)
  })
  return items
}

/**
 * Reads the `page` URL parameter. Missing means page 1.
 * Returns null when it's present but not a whole number of 1 or more.
 */
export function parsePageParam(value: string | null): number | null {
  if (value === null) return 1
  if (!/^\d+$/.test(value)) return null
  const n = Number(value)
  return Number.isSafeInteger(n) && n >= 1 ? n : null
}

/** "Showing 13–24 of 104" numbers for a page. */
export function getShownRange(page: number, pageSize: number, total: number) {
  const from = Math.min((page - 1) * pageSize + 1, total)
  const to = Math.min(page * pageSize, total)
  return { from, to }
}
