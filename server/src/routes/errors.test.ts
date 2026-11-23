import { type AddressInfo } from 'node:net'
import express from 'express'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { apiNotFound, errorHandler } from './errors.js'

let base = ''
let close = () => {}

beforeAll(async () => {
  const app = express()
  app.use(express.json())
  app.get('/api/throws', () => {
    throw new Error('boom')
  })
  app.get('/api/rejects', async () => {
    throw new Error('boom')
  })
  app.post('/api/echo', (req, res) => {
    res.json(req.body)
  })
  app.use('/api', apiNotFound)
  app.use(errorHandler)
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = () => server.close()
})
afterAll(() => close())

const json = async (res: Response) => ({ status: res.status, type: res.headers.get('content-type'), body: await res.json() })

describe('API error handling', () => {
  it.each(['/api/throws', '/api/rejects'])('answers %s with a JSON 500 and logs it', async (path) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await json(await fetch(base + path))
    expect(res).toMatchObject({ status: 500, body: { error: 'Something went wrong' } })
    expect(res.type).toMatch(/application\/json/)
    expect(log).toHaveBeenCalledWith(`GET ${path} failed`, expect.any(Error))
    log.mockRestore()
  })

  it('answers broken JSON with a 400', async () => {
    const res = await fetch(`${base}/api/echo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' })
    expect(await json(res)).toMatchObject({ status: 400, body: { error: 'Invalid JSON' } })
  })

  it('answers unknown API paths with a JSON 404', async () => {
    expect(await json(await fetch(`${base}/api/nothing-here`))).toMatchObject({ status: 404, body: { error: 'Not found' } })
  })
})
