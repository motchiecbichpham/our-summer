import { type AgeGroup } from '../api/types'
import { parsePageParam } from './pagination'

export const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
export const DIFFICULTIES: readonly number[] = [1, 2, 3]
export const MAX_QUERY_LENGTH = 100
const SLUG = /^[a-z0-9-]+$/

/** Everything the case study list keeps in the URL. */
export type ListQuery = {
  q: string
  ages: AgeGroup[]
  difficulties: number[]
  devices: string[]
  page: number
}

export type ListFilterKey = 'ages' | 'difficulties' | 'devices'

const unique = <T,>(values: T[]) => [...new Set(values)]
const inOrder = <T,>(values: T[], order: readonly T[]) =>
  order.filter((value) => values.includes(value))

function readList(params: URLSearchParams, name: string): string[] {
  const raw = params.get(name)
  if (!raw) return []
  return unique(raw.split(',').map((v) => v.trim()).filter(Boolean))
}

/** Reads the list state from the URL. Unknown values and an invalid page are dropped. */
export function parseListQuery(params: URLSearchParams): ListQuery {
  const ages = readList(params, 'age').filter((a): a is AgeGroup =>
    (AGE_GROUPS as readonly string[]).includes(a),
  )
  const difficulties = readList(params, 'difficulty')
    .filter((d) => /^\d$/.test(d))
    .map(Number)
  return {
    q: (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH),
    ages: inOrder(ages, AGE_GROUPS),
    difficulties: inOrder(difficulties, DIFFICULTIES),
    devices: readList(params, 'device').filter((d) => SLUG.test(d)),
    page: parsePageParam(params.get('page')) ?? 1,
  }
}

const list = (values: (string | number)[]) => values.map((v) => encodeURIComponent(v)).join(',')

/**
 * The canonical URL search string for a query, e.g. "?q=water&difficulty=1,2&page=2",
 * or "" for the plain list. Params always come in the same order, and commas stay readable.
 */
export function toSearch(query: ListQuery): string {
  const parts: string[] = []
  const q = query.q.trim()
  if (q) parts.push(`q=${encodeURIComponent(q)}`)
  const ages = inOrder(query.ages, AGE_GROUPS)
  if (ages.length) parts.push(`age=${list(ages)}`)
  const difficulties = inOrder(query.difficulties, DIFFICULTIES)
  if (difficulties.length) parts.push(`difficulty=${list(difficulties)}`)
  const devices = unique(query.devices)
  if (devices.length) parts.push(`device=${list(devices)}`)
  if (query.page > 1) parts.push(`page=${query.page}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

/** Applies changes and goes back to page 1, unless the change is the page itself. */
export function withChanges(query: ListQuery, changes: Partial<ListQuery>): ListQuery {
  return { ...query, page: 1, ...changes }
}

/** Adds the value to a filter, or removes it if it is already there. */
export function toggleFilter(query: ListQuery, key: ListFilterKey, value: string): ListQuery {
  const current: string[] = query[key].map(String)
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  if (key === 'difficulties') return withChanges(query, { difficulties: next.map(Number) })
  if (key === 'ages') return withChanges(query, { ages: next as AgeGroup[] })
  return withChanges(query, { devices: next })
}

export const filterCount = (query: ListQuery) =>
  query.ages.length + query.difficulties.length + query.devices.length

export const hasSearchOrFilters = (query: ListQuery) => query.q !== '' || filterCount(query) > 0

export const emptyQuery: ListQuery = { q: '', ages: [], difficulties: [], devices: [], page: 1 }
