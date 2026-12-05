import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { getPublishedCaseStudy, listPublishedCaseStudies } from '../db/caseStudies.js'
import { listDevicesInPublishedCases } from '../db/devices.js'
import { startTestServer } from '../test/http.js'

vi.mock('../db/caseStudies.js', () => ({ listPublishedCaseStudies: vi.fn(), getPublishedCaseStudy: vi.fn() }))
vi.mock('../db/devices.js', () => ({ listDevicesInPublishedCases: vi.fn() }))

const list = vi.mocked(listPublishedCaseStudies)
const listDevices = vi.mocked(listDevicesInPublishedCases)
const getOne = vi.mocked(getPublishedCaseStudy)
let server: Awaited<ReturnType<typeof startTestServer>>

beforeAll(async () => {
  server = await startTestServer()
})
afterAll(() => server.close())

describe('GET /api/case-studies (no database)', () => {
  it.each([
    'page=0',
    'page=-1',
    'page=abc',
    'page=1.5',
    'pageSize=0',
    'pageSize=49',
    `q=${'x'.repeat(101)}`,
    'age=adult',
    'difficulty=4',
    'lang=de',
  ])(
    'returns 400 for %s',
    async (qs) => {
      const res = await server.get(`/api/case-studies?${qs}`)
      expect(res.status).toBe(400)
      expect(res.body).toEqual({ error: { code: 'bad_request', message: expect.any(String), details: [] } })
      expect(list).not.toHaveBeenCalled()
    },
  )

  it('returns 500 with a generic message and logs the real error when the database fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    list.mockRejectedValueOnce(new Error('connect ECONNREFUSED'))

    const res = await server.get('/api/case-studies')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: { code: 'internal_error', message: 'Could not load case studies', details: [] } })
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED')
    expect(logged).toHaveBeenCalled()
    logged.mockRestore()
  })

  it('passes the parsed page and size to the db layer', async () => {
    list.mockResolvedValueOnce({ items: [], page: 2, pageSize: 5, total: 0, totalPages: 0 })
    const res = await server.get('/api/case-studies?page=2&pageSize=5')
    expect(res.status).toBe(200)
    expect(list).toHaveBeenCalledWith(
      { q: null, ages: [], difficulties: [], devices: [], lang: 'en' },
      2,
      5,
    )
  })

  it('passes the parsed filters to the db layer', async () => {
    list.mockResolvedValueOnce({ items: [], page: 1, pageSize: 12, total: 0, totalPages: 0 })
    await server.get('/api/case-studies?q=%20sensor%20&age=secondary&difficulty=1,2&device=gas-sensor&lang=fr')
    expect(list).toHaveBeenLastCalledWith(
      { q: 'sensor', ages: ['secondary'], difficulties: [1, 2], devices: ['gas-sensor'], lang: 'fr' },
      1,
      12,
    )
  })
})

describe('GET /api/devices (no database)', () => {
  it('returns 400 for an unknown language', async () => {
    const res = await server.get('/api/devices?lang=de')
    expect(res.status).toBe(400)
    expect(listDevices).not.toHaveBeenCalled()
  })

  it('passes the language to the db layer, English by default', async () => {
    listDevices.mockResolvedValue([])
    await server.get('/api/devices')
    expect(listDevices).toHaveBeenLastCalledWith('en')
    await server.get('/api/devices?lang=vi')
    expect(listDevices).toHaveBeenLastCalledWith('vi')
  })

  it('returns 500 with a generic message when the database fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    listDevices.mockRejectedValueOnce(new Error('connect ECONNREFUSED'))

    const res = await server.get('/api/devices')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: { code: 'internal_error', message: 'Could not load devices', details: [] } })
    expect(logged).toHaveBeenCalled()
    logged.mockRestore()
  })
})

describe('GET /api/case-studies/:slug (no database)', () => {
  it('returns 404 without querying for a malformed slug', async () => {
    const res = await server.get('/api/case-studies/Bad_Slug')
    expect(res.status).toBe(404)
    expect(getOne).not.toHaveBeenCalled()
  })

  it('returns 500 with a generic message when the database fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    getOne.mockRejectedValueOnce(new Error('connect ECONNREFUSED'))
    const res = await server.get('/api/case-studies/hanoi-study-room')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: { code: 'internal_error', message: 'Could not load the case study', details: [] } })
    logged.mockRestore()
  })

  it('passes the slug and language to the db layer', async () => {
    getOne.mockResolvedValueOnce(null)
    const res = await server.get('/api/case-studies/hanoi-study-room?lang=vi')
    expect(res.status).toBe(404)
    expect(getOne).toHaveBeenLastCalledWith('hanoi-study-room', 'vi', null)
  })
})
