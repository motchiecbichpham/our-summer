export const DEFAULT_PAGE_SIZE = 12
export const MAX_PAGE_SIZE = 48

export type PaginationResult =
  | { ok: true; page: number; pageSize: number }
  | { ok: false; error: string }

/** Reads one positive integer query value, or the default when it's missing. */
function readInt(value: unknown, fallback: number, min: number, max: number): number | null {
  if (value === undefined) return fallback
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const n = Number(value)
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : null
}

/** Validates `page` and `pageSize` from a request query. */
export function parsePagination(query: Record<string, unknown>): PaginationResult {
  const page = readInt(query.page, 1, 1, Number.MAX_SAFE_INTEGER)
  if (page === null) return { ok: false, error: 'page must be an integer of 1 or more' }

  const pageSize = readInt(query.pageSize, DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE)
  if (pageSize === null) {
    return { ok: false, error: `pageSize must be an integer from 1 to ${MAX_PAGE_SIZE}` }
  }

  return { ok: true, page, pageSize }
}
