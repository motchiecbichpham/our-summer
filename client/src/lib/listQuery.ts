import { type AgeGroup } from '../api/types'
import { parsePageParam } from './pagination'

export const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
export const DIFFICULTIES: readonly number[] = [1, 2, 3]
export const MAX_QUERY_LENGTH = 100
const SLUG = /^[a-z0-9-]+$/

export type ListQuery = {
  q: string
  ages: AgeGroup[]
  difficulties: number[]
  slugs: string[]
  page: number
}

export type ListFilterKey = 'ages' | 'difficulties' | 'slugs'

const unique = <T,>(values: T[]) => [...new Set(values)]
const inOrder = <T,>(values: T[], order: readonly T[]) =>
  order.filter((value) => values.includes(value))

function readList(params: URLSearchParams, name: string): string[] {
  const raw = params.get(name)
  if (!raw) return []
  return unique(raw.split(',').map((v) => v.trim()).filter(Boolean))
}

const list = (values: (string | number)[]) => values.map((v) => encodeURIComponent(v)).join(',')

export type ListQueryCodec = {
  parse: (params: URLSearchParams) => ListQuery
  toSearch: (query: ListQuery) => string
}

export function createListQueryCodec(slugParam: string): ListQueryCodec {
  return {
    parse(params) {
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
        slugs: readList(params, slugParam).filter((d) => SLUG.test(d)),
        page: parsePageParam(params.get('page')) ?? 1,
      }
    },
    toSearch(query) {
      const parts: string[] = []
      const q = query.q.trim()
      if (q) parts.push(`q=${encodeURIComponent(q)}`)
      const ages = inOrder(query.ages, AGE_GROUPS)
      if (ages.length) parts.push(`age=${list(ages)}`)
      const difficulties = inOrder(query.difficulties, DIFFICULTIES)
      if (difficulties.length) parts.push(`difficulty=${list(difficulties)}`)
      const slugs = unique(query.slugs)
      if (slugs.length) parts.push(`${slugParam}=${list(slugs)}`)
      if (query.page > 1) parts.push(`page=${query.page}`)
      return parts.length ? `?${parts.join('&')}` : ''
    },
  }
}

export function withChanges(query: ListQuery, changes: Partial<ListQuery>): ListQuery {
  return { ...query, page: 1, ...changes }
}

export function toggleFilter(query: ListQuery, key: ListFilterKey, value: string): ListQuery {
  const current: string[] = query[key].map(String)
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  if (key === 'difficulties') return withChanges(query, { difficulties: next.map(Number) })
  if (key === 'ages') return withChanges(query, { ages: next as AgeGroup[] })
  return withChanges(query, { slugs: next })
}

export const filterCount = (query: ListQuery) =>
  query.ages.length + query.difficulties.length + query.slugs.length

export const hasSearchOrFilters = (query: ListQuery) => query.q !== '' || filterCount(query) > 0

export const emptyQuery: ListQuery = { q: '', ages: [], difficulties: [], slugs: [], page: 1 }
