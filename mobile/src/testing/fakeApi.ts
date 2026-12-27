// A fake /api behind global fetch for screen tests: each test lists the routes it serves (method and path, without
// the query, which a route function can read from its URL). Unlisted requests fail the test loudly. `offline` makes fetch reject, as with no network.
import { type HomeResponse, type HomeSuggestion, type PublicUser } from '../shared'

export const API_URL = 'http://api.test:3001'

type Reply = { status: number; body?: unknown } | 'offline'
export type Routes = Record<string, Reply | ((url: string) => Reply)>

export const json = (status: number, body?: unknown): Reply => ({ status, body })

export function installFakeApi(routes: Routes): jest.Mock {
  process.env.EXPO_PUBLIC_API_URL = API_URL
  const fetchMock = jest.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace(API_URL, '').split('?')[0]
    const key = `${init?.method ?? 'GET'} ${path}`
    const route = routes[key]
    if (!route) throw new Error(`fake api: no route for ${key}`)
    const reply = typeof route === 'function' ? route(url) : route
    if (reply === 'offline') throw new TypeError('Network request failed')
    if (reply.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status, headers: { 'Content-Type': 'application/json' } })
  })
  global.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

/** A student as /api/auth/me returns them. */
export const student = (changes: Partial<PublicUser> = {}): PublicUser => ({
  id: 1,
  nickname: 'Mai',
  email: 'mai@example.com',
  preferredLang: 'en',
  isAdmin: false,
  ageGroup: 'primary',
  tourDoneAt: '2026-12-01T10:00:00.000Z',
  ...changes,
})

/** Rainbow milk, which a primary student gets from the real seeds (docs/specs/home-onboarding.md). */
export const rainbowMilk = (changes: Partial<HomeSuggestion> = {}): HomeSuggestion => ({
  kind: 'experiment',
  slug: 'rainbow-milk',
  title: 'Rainbow milk',
  coverImageUrl: null,
  difficulty: 1,
  estimatedMinutes: 10,
  needsAdult: false,
  ageGroup: 'primary',
  matchesAgeGroup: true,
  status: 'not_started',
  ...changes,
})

export const homeWith = (suggestion: HomeSuggestion | null, ageGroup: HomeResponse['ageGroup'] = 'primary'): HomeResponse => ({
  ageGroup,
  suggestion,
})
