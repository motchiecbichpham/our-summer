import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getLifeScienceCover } from '../db/images.js'
import { getPublishedCourse, listPublishedCourses } from '../db/lifeScience.js'
import { startTestServer } from '../test/http.js'

vi.mock('../db/lifeScience.js', () => ({ listPublishedCourses: vi.fn(), getPublishedCourse: vi.fn() }))
vi.mock('../db/images.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../db/images.js')>()),
  getLifeScienceCover: vi.fn(),
}))

const list = vi.mocked(listPublishedCourses)
const cover = vi.mocked(getLifeScienceCover)
const detail = vi.mocked(getPublishedCourse)
let server: Awaited<ReturnType<typeof startTestServer>>

beforeAll(async () => {
  server = await startTestServer()
})
afterAll(() => server.close())
beforeEach(() => {
  list.mockReset()
  cover.mockReset()
  detail.mockReset()
})

describe('GET /api/life-science-courses (no database)', () => {
  it.each(['page=0', 'page=abc', 'pageSize=0', 'pageSize=49', 'lang=de'])('returns 400 for %s', async (qs) => {
    const res = await server.get(`/api/life-science-courses?${qs}`)
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
    expect(list).not.toHaveBeenCalled()
  })

  it('passes the language, page and page size to the query', async () => {
    list.mockResolvedValue({ items: [], page: 2, pageSize: 12, total: 0, totalPages: 0 })
    const res = await server.get('/api/life-science-courses?lang=vi&page=2')
    expect(res.status).toBe(200)
    expect(list).toHaveBeenCalledWith('vi', 2, 12)
  })

  it('returns 500 without the details when the query fails', async () => {
    list.mockRejectedValue(new Error('relation "life_science_course" does not exist'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await server.get('/api/life-science-courses')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: { code: 'internal_error', message: 'Could not load courses', details: [] } })
  })
})

describe('GET /api/life-science-courses/:slug/images/cover (no database)', () => {
  it('returns 404 for a malformed slug without querying', async () => {
    const res = await server.get('/api/life-science-courses/Bad_Slug/images/cover')
    expect(res.status).toBe(404)
    expect(cover).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown or unpublished course', async () => {
    cover.mockResolvedValue(null)
    const res = await server.get('/api/life-science-courses/how-a-seed-grows/images/cover')
    expect(res.status).toBe(404)
  })

  it('sends the stored SVG', async () => {
    const data = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')
    cover.mockResolvedValue({ contentType: 'image/svg+xml', data, sha256: 'a'.repeat(64) })
    const res = await server.getBytes('/api/life-science-courses/how-a-seed-grows/images/cover')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('image/svg+xml')
    expect(res.bytes.equals(data)).toBe(true)
  })
})

describe('GET /api/life-science-courses/:slug (no database)', () => {
  it('returns 400 for a bad lang without querying', async () => {
    const res = await server.get('/api/life-science-courses/how-a-seed-grows?lang=de')
    expect(res.status).toBe(400)
    expect(detail).not.toHaveBeenCalled()
  })

  it('returns 404 for a malformed slug without querying', async () => {
    const res = await server.get('/api/life-science-courses/Bad_Slug')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Course not found' })
    expect(detail).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown or draft course', async () => {
    detail.mockResolvedValue(null)
    const res = await server.get('/api/life-science-courses/unknown-slug')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Course not found' })
  })

  it('passes the slug and language to the query', async () => {
    detail.mockResolvedValue(null)
    await server.get('/api/life-science-courses/how-a-seed-grows?lang=vi')
    expect(detail).toHaveBeenCalledWith('how-a-seed-grows', 'vi')
  })

  it('returns 500 without the details when the query fails', async () => {
    detail.mockRejectedValue(new Error('relation "life_science_course" does not exist'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await server.get('/api/life-science-courses/how-a-seed-grows')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'Could not load the course' })
  })
})
