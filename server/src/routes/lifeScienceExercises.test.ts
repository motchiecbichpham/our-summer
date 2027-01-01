import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getLifeScienceExerciseCover } from '../db/images.js'
import { getPublishedExercise, listPublishedExercises } from '../db/lifeScienceExercises.js'
import { startTestServer } from '../test/http.js'

vi.mock('../db/lifeScienceExercises.js', () => ({ listPublishedExercises: vi.fn(), getPublishedExercise: vi.fn() }))
vi.mock('../db/images.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../db/images.js')>()),
  getLifeScienceExerciseCover: vi.fn(),
}))

const list = vi.mocked(listPublishedExercises)
const detail = vi.mocked(getPublishedExercise)
const cover = vi.mocked(getLifeScienceExerciseCover)
const BASE = '/api/life-science-exercises'
let server: Awaited<ReturnType<typeof startTestServer>>

beforeAll(async () => {
  server = await startTestServer()
})
afterAll(() => server.close())
beforeEach(() => vi.resetAllMocks())

describe('GET /api/life-science-exercises (no database)', () => {
  it.each(['page=0', 'pageSize=49', 'lang=de', 'age=primary', 'age=3-5,99', 'age=3-5&age=6-8'])('returns 400 for %s', async (qs) => {
    const res = await server.get(`${BASE}?${qs}`)
    expect(res.status).toBe(400)
    expect(res.body).toMatchObject({ error: { code: expect.any(String), details: [] } })
    expect(list).not.toHaveBeenCalled()
  })

  it('passes the language, age ranges and page to the query', async () => {
    list.mockResolvedValue({ items: [], page: 2, pageSize: 12, total: 0, totalPages: 0 })
    expect((await server.get(`${BASE}?lang=vi&page=2&age=3-5,%209-10,3-5`)).status).toBe(200)
    expect(list).toHaveBeenCalledWith({ lang: 'vi', ages: ['3-5', '9-10'], page: 2, pageSize: 12 })
  })

  it('returns 500 without the details when the query fails', async () => {
    list.mockRejectedValue(new Error('relation "life_science_exercise" does not exist'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await server.get(BASE)
    expect(res.status).toBe(500)
    expect(JSON.stringify(res.body)).not.toContain('relation')
  })
})

describe('GET /api/life-science-exercises/:slug (no database)', () => {
  it('returns 404 for a malformed slug without querying', async () => {
    expect((await server.get(`${BASE}/Bad_Slug`)).status).toBe(404)
    expect((await server.get(`${BASE}/Bad_Slug/images/cover`)).status).toBe(404)
    expect(detail).not.toHaveBeenCalled()
    expect(cover).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown exercise or cover, and 400 for a bad lang', async () => {
    detail.mockResolvedValue(null)
    cover.mockResolvedValue(null)
    expect((await server.get(`${BASE}/no-such-exercise`)).status).toBe(404)
    expect((await server.get(`${BASE}/no-such-exercise/images/cover`)).status).toBe(404)
    expect((await server.get(`${BASE}/who-says-moo?lang=de`)).status).toBe(400)
  })
})
