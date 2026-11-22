export type PageItem = number | 'gap'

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

export function parsePageParam(value: string | null): number | null {
  if (value === null) return 1
  if (!/^\d+$/.test(value)) return null
  const n = Number(value)
  return Number.isSafeInteger(n) && n >= 1 ? n : null
}

export function getShownRange(page: number, pageSize: number, total: number) {
  const from = Math.min((page - 1) * pageSize + 1, total)
  const to = Math.min(page * pageSize, total)
  return { from, to }
}
