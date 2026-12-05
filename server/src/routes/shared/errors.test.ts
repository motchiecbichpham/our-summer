import { type AddressInfo } from 'node:net'
import express from 'express'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { apiNotFound, errorBody, errorHandler, fieldError, sendError } from './errors.js'

let base = ''
let close = () => {}

beforeAll(async () => {
  const app = express()
  app.use(express.json({ limit: '10b' }))
  app.get('/api/throws', () => {
    throw new Error('boom')
  })
  app.get('/api/rejects', async () => {
    throw new Error('boom')
  })
  app.post('/api/echo', (req, res) => {
    res.json(req.body)
  })
  app.get('/api/limited', (_req, res) => {
    res.set('Retry-After', '30')
    sendError(res, 429, 'Too many tries')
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
const post = (body: string) => fetch(`${base}/api/echo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body })

describe('errorBody', () => {
  it('picks the code from the status and defaults to no details', () => {
    expect(errorBody(404, 'Case study not found')).toEqual({
      error: { code: 'not_found', message: 'Case study not found', details: [] },
    })
    expect(errorBody(422, 'Bad email', [fieldError('email', 'Bad email')]).error).toEqual({
      code: 'validation_failed',
      message: 'Bad email',
      details: [{ field: 'email', message: 'Bad email', code: 'invalid' }],
    })
  })

  it('takes a more specific code when one is given', () => {
    expect(errorBody(409, 'This attempt is over', [], 'attempt_over').error.code).toBe('attempt_over')
  })

  it('names a field the status explains: taken on a conflict, incorrect on a 403', () => {
    expect(fieldError('email', 'Email already registered', 409)).toEqual({ field: 'email', message: 'Email already registered', code: 'taken' })
    expect(fieldError('currentPassword', 'Wrong password', 403).code).toBe('incorrect')
    expect(fieldError('nickname', 'Too long', 422).code).toBe('invalid')
  })
})

describe('API error handling', () => {
  it.each(['/api/throws', '/api/rejects'])('answers %s with a JSON 500 that says nothing about why, and logs it', async (path) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await json(await fetch(base + path))
    expect(res).toEqual({
      status: 500,
      type: expect.stringMatching(/application\/json/),
      body: { error: { code: 'internal_error', message: 'Something went wrong', details: [] } },
    })
    expect(log).toHaveBeenCalledWith(`GET ${path} failed`, expect.any(Error))
    log.mockRestore()
  })

  it('answers broken JSON with a 400', async () => {
    expect(await json(await post('{'))).toMatchObject({
      status: 400,
      body: { error: { code: 'bad_request', message: 'Invalid JSON', details: [] } },
    })
  })

  it('answers a body over the limit with a 413', async () => {
    expect(await json(await post('{"a":"far too long"}'))).toMatchObject({
      status: 413,
      body: { error: { code: 'payload_too_large', message: 'Request body is too large', details: [] } },
    })
  })

  it('answers unknown API paths with a JSON 404', async () => {
    expect(await json(await fetch(`${base}/api/nothing-here`))).toMatchObject({
      status: 404,
      body: { error: { code: 'not_found', message: 'Not found', details: [] } },
    })
  })

  it('sends a 429 with the rate_limited code', async () => {
    const res = await fetch(`${base}/api/limited`)
    expect(res.headers.get('retry-after')).toBe('30')
    expect(await json(res)).toMatchObject({ status: 429, body: { error: { code: 'rate_limited' } } })
  })
})
