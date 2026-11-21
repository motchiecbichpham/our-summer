// Route behaviour without a database: validation errors and database failures.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { listPublishedCaseStudies } from '../db/caseStudies.js'
import { startTestServer } from '../test/http.js'

vi.mock('../db/caseStudies.js', () => ({ listPublishedCaseStudies: vi.fn() }))

const list = vi.mocked(listPublishedCaseStudies)
let server: Awaited<ReturnType<typeof startTestServer>>

beforeAll(async () => {
  server = await startTestServer()
})
afterAll(() => server.close())

describe('GET /api/case-studies (no database)', () => {
  it.each(['page=0', 'page=-1', 'page=abc', 'page=1.5', 'pageSize=0', 'pageSize=49'])(
    'returns 400 for %s',
    async (qs) => {
      const res = await server.get(`/api/case-studies?${qs}`)
      expect(res.status).toBe(400)
      expect(res.body).toHaveProperty('error')
      expect(list).not.toHaveBeenCalled()
    },
  )

  it('returns 500 with a generic message and logs the real error when the database fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    list.mockRejectedValueOnce(new Error('connect ECONNREFUSED'))

    const res = await server.get('/api/case-studies')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'Could not load case studies' })
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED')
    expect(logged).toHaveBeenCalled()
    logged.mockRestore()
  })

  it('passes the parsed page and size to the db layer', async () => {
    list.mockResolvedValueOnce({ items: [], page: 2, pageSize: 5, total: 0, totalPages: 0 })
    const res = await server.get('/api/case-studies?page=2&pageSize=5')
    expect(res.status).toBe(200)
    expect(list).toHaveBeenCalledWith(2, 5)
  })
})
