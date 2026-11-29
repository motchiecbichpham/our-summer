import { describe, expect, it } from 'vitest'
import { fieldOf, readApiError } from './errors'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('readApiError', () => {
  it('reads the error envelope', async () => {
    const error = {
      code: 'validation_failed',
      message: 'Enter a valid email',
      details: [{ field: 'email', message: 'Enter a valid email', code: 'invalid' }],
    }
    expect(await readApiError(json(422, { error }))).toEqual(error)
  })

  it('keeps only the well-formed details', async () => {
    const res = json(422, {
      error: { code: 'validation_failed', message: 'Bad', details: [{ field: 'email', message: 'Bad', code: 'invalid' }, { field: 3 }, 'x'] },
    })
    expect((await readApiError(res)).details).toEqual([{ field: 'email', message: 'Bad', code: 'invalid' }])
  })

  it.each([
    ['a body that is not JSON', new Response('<html>Bad gateway</html>', { status: 502 })],
    ['an empty body', new Response(null, { status: 503 })],
    ['the old { error: string } shape', json(500, { error: 'boom' })],
  ])('falls back to the status for %s', async (_label, res) => {
    expect(await readApiError(res)).toMatchObject({ message: `Request failed (${res.status})`, details: [] })
  })

  it('falls back to a code that matches the status', async () => {
    expect((await readApiError(new Response(null, { status: 404 }))).code).toBe('not_found')
    expect((await readApiError(new Response(null, { status: 429 }))).code).toBe('rate_limited')
    expect((await readApiError(new Response('<html>Bad gateway</html>', { status: 502 }))).code).toBe('internal_error')
  })
})

describe('fieldOf', () => {
  const error = {
    code: 'validation_failed' as const,
    message: 'Bad',
    details: [
      { field: 'steps[0].text', message: 'Too long', code: 'content_rule' as const },
      { field: 'email', message: 'Bad', code: 'invalid' as const },
    ],
  }

  it('names the first field a detail points at, skipping content rules', () => {
    expect(fieldOf(error)).toBe('email')
  })

  it('only names a field from the allowed list when one is given', () => {
    expect(fieldOf(error, ['nickname', 'email'] as const)).toBe('email')
    expect(fieldOf(error, ['nickname'] as const)).toBeUndefined()
  })
})
