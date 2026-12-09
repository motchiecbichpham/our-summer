import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { requireUser } from '../auth/sessionMiddleware.js'
import { resetRateLimits } from '../auth/rateLimit.js'
import { hashToken } from '../auth/sessionTokens.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'

const testUrl = process.env.TEST_DATABASE_URL

const minh = { nickname: 'Minh', email: 'minh@example.com', password: 'password123', lang: 'vi', ageGroup: 'secondary' }

const sessionCookie = (setCookies: string[]) => {
  const header = setCookies.find((c) => c.startsWith('os_session='))
  return header ? header.split(';')[0] : null
}
const tokenOf = (cookie: string) => decodeURIComponent(cookie.slice('os_session='.length))

describe.skipIf(!testUrl)('accounts against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const signUp = (body: Record<string, unknown> = minh, ip = '10.0.0.1') =>
    server.post('/api/auth/sign-up', body, { headers: { 'x-forwarded-for': ip } })
  const signIn = (body: Record<string, unknown>, options: { cookie?: string; ip?: string } = {}) =>
    server.post('/api/auth/sign-in', body, {
      cookie: options.cookie,
      headers: { 'x-forwarded-for': options.ip ?? '10.0.0.1' },
    })
  const me = async (cookie?: string) => {
    const res = await server.get('/api/auth/me', { cookie })
    return { ...res, user: (res.body as { user: unknown }).user }
  }

  beforeAll(async () => {
    vi.stubEnv('TRUST_PROXY', '1')
    await resetTestDatabase(pool)
    server = await startTestServer((app) => {
      app.get('/api/test/private', requireUser, (_req, res) => {
        res.json({ ok: true })
      })
    })
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
  })

  afterAll(async () => {
    vi.unstubAllEnvs()
    await server?.close()
    await pool.end()
  })

  it('AC1: sign-up returns the user, an HttpOnly Lax cookie, and stores a scrypt hash', async () => {
    const res = await signUp()
    expect(res.status).toBe(201)
    expect(res.body).toEqual({
      user: {
        id: 1,
        nickname: 'Minh',
        email: 'minh@example.com',
        preferredLang: 'vi',
        isAdmin: false,
        ageGroup: 'secondary',
        tourDoneAt: null,
      },
    })
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i)
    expect(res.headers.get('cache-control')).toBe('no-store')

    const header = res.setCookies.find((c) => c.startsWith('os_session='))!
    expect(header).toMatch(/HttpOnly/)
    expect(header).toMatch(/SameSite=Lax/)
    expect(header).toMatch(/Path=\//)
    expect(header).toMatch(/Max-Age=2592000/)
    expect(header).not.toMatch(/Secure/)

    const { rows } = await pool.query<{ password_hash: string; last_sign_in_at: Date | null }>(
      'select password_hash, last_sign_in_at from app_user',
    )
    expect(rows[0].password_hash).toMatch(/^scrypt\$15\$8\$1\$/)
    expect(rows[0].last_sign_in_at).not.toBeNull()

    const cookie = sessionCookie(res.setCookies)!
    const sessions = await pool.query<{ token_hash: Buffer }>('select token_hash from user_session')
    expect(sessions.rows).toHaveLength(1)
    expect(sessions.rows[0].token_hash.equals(hashToken(tokenOf(cookie)))).toBe(true)
  })

  it('sign-up needs an age range, stores it, and /me returns it', async () => {
    for (const ageGroup of [undefined, 'adult']) {
      const res = await signUp({ ...minh, ageGroup })
      expect(res.status).toBe(422)
      expect(res.body).toEqual({ error: { code: 'validation_failed', message: 'choose an age range', details: [{ field: 'ageGroup', message: 'choose an age range', code: 'invalid' }] } })
    }
    expect((await pool.query('select count(*)::int as n from app_user')).rows[0].n).toBe(0)

    const res = await signUp({ ...minh, ageGroup: 'high_school' })
    expect(res.status).toBe(201)
    const { rows } = await pool.query<{ age_group: string }>('select age_group from app_user')
    expect(rows[0].age_group).toBe('high_school')
    expect((await me(sessionCookie(res.setCookies)!)).user).toMatchObject({ ageGroup: 'high_school' })
  })

  it('AC1: the cookie is Secure when NODE_ENV=production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    try {
      const res = await signUp()
      expect(res.setCookies.find((c) => c.startsWith('os_session='))).toMatch(/Secure/)
    } finally {
      vi.stubEnv('NODE_ENV', 'test')
    }
  })

  it('AC2: an email registered in another case or with spaces is a 409', async () => {
    await signUp()
    const res = await signUp({ ...minh, email: 'MINH@example.com ' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: { code: 'conflict', message: 'Email already registered', details: [{ field: 'email', message: 'Email already registered', code: 'taken' }] } })
  })

  it('AC2: two sign-ups at the same time give one 201 and one 409', async () => {
    const results = await Promise.all([signUp(), signUp()])
    expect(results.map((r) => r.status).sort()).toEqual([201, 409])
  })

  it.each([
    [{ nickname: '' }, 'nickname'],
    [{ nickname: 'x'.repeat(41) }, 'nickname'],
    [{ email: 'not-an-email' }, 'email'],
    [{ password: 'x'.repeat(7) }, 'password'],
    [{ password: 'x'.repeat(129) }, 'password'],
  ])('AC3: invalid %o returns 422 with field %s', async (change, field) => {
    const res = await signUp({ ...minh, ...change })
    expect(res.status).toBe(422)
    expect(res.body).toMatchObject({ error: { code: 'validation_failed', details: [{ field, code: 'invalid' }] } })
  })

  it('AC3: a missing lang stores en', async () => {
    const res = await signUp({ nickname: 'Lea', email: 'lea@example.com', password: 'password123', ageGroup: 'primary' })
    expect(res.body).toMatchObject({ user: { preferredLang: 'en' } })
  })

  it('AC4: sign-in with the right password returns the user and a new cookie', async () => {
    const first = sessionCookie((await signUp()).setCookies)
    const res = await signIn({ email: ' Minh@Example.COM', password: 'password123' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ user: { nickname: 'Minh' } })
    const second = sessionCookie(res.setCookies)
    expect(second).not.toBeNull()
    expect(second).not.toBe(first)
  })

  it('AC4: wrong password, unknown email and missing fields all get the same 401', async () => {
    await signUp()
    const bodies = [
      { email: 'minh@example.com', password: 'wrong-password' },
      { email: 'nobody@example.com', password: 'password123' },
      { email: 'minh@example.com' },
      {},
    ]
    for (const body of bodies) {
      const res = await signIn(body)
      expect(res.status).toBe(401)
      expect(res.body).toEqual({ error: { code: 'unauthorized', message: 'Email or password is wrong', details: [] } })
      expect(sessionCookie(res.setCookies)).toBeNull()
    }
  })

  it('AC4: signing in again with an existing cookie ends the old session', async () => {
    const old = sessionCookie((await signUp()).setCookies)!
    await signIn({ email: 'minh@example.com', password: 'password123' }, { cookie: old })
    expect((await me(old)).user).toBeNull()
    expect((await pool.query('select 1 from user_session')).rowCount).toBe(1)
  })

  it('AC5: /me returns the user with a valid cookie and null otherwise', async () => {
    const cookie = sessionCookie((await signUp()).setCookies)!
    expect((await me(cookie)).user).toMatchObject({ nickname: 'Minh' })
    expect((await me()).user).toBeNull()

    const madeUp = await me('os_session=made-up-token')
    expect(madeUp.status).toBe(200)
    expect(madeUp.user).toBeNull()
    expect(madeUp.setCookies.find((c) => c.startsWith('os_session=;'))).toBeDefined()
  })

  it('AC5: an expired session is signed out and its cookie cleared', async () => {
    const cookie = sessionCookie((await signUp()).setCookies)!
    await pool.query(`update user_session set expires_at = now() - interval '1 second'`)
    const res = await me(cookie)
    expect(res.user).toBeNull()
    expect(res.setCookies.find((c) => c.startsWith('os_session=;'))).toBeDefined()
  })

  it('AC5: expired sessions are deleted at the next sign-in', async () => {
    await signUp()
    await pool.query(`update user_session set expires_at = now() - interval '1 day'`)
    await signIn({ email: 'minh@example.com', password: 'password123' })
    const { rows } = await pool.query<{ expired: number }>(
      'select count(*)::int as expired from user_session where expires_at < now()',
    )
    expect(rows[0].expired).toBe(0)
  })

  it('AC6: sign-out ends only this device, clears the cookie and is safe to repeat', async () => {
    const laptop = sessionCookie((await signUp()).setCookies)!
    const phone = sessionCookie((await signIn({ email: 'minh@example.com', password: 'password123' })).setCookies)!

    const out = await server.post('/api/auth/sign-out', {}, { cookie: laptop })
    expect(out.status).toBe(204)
    expect(out.setCookies.find((c) => c.startsWith('os_session=;'))).toBeDefined()
    expect((await me(laptop)).user).toBeNull()
    expect((await me(phone)).user).toMatchObject({ nickname: 'Minh' })

    expect((await server.post('/api/auth/sign-out', {}, { cookie: laptop })).status).toBe(204)
    expect((await server.post('/api/auth/sign-out', {})).status).toBe(204)
  })

  describe('bearer transport', () => {
    const bearerSignUp = () =>
      server.post('/api/auth/sign-up', minh, { headers: { 'x-session-transport': 'bearer', 'x-forwarded-for': '10.0.0.1' } })
    const tokenFrom = async () => ((await bearerSignUp()).body as { token: string }).token
    const meWith = async (authorization: string) => {
      const res = await server.get('/api/auth/me', { headers: { authorization } })
      return { ...res, user: (res.body as { user: { email: string } | null }).user }
    }

    it('returns a token and sets no cookie when the bearer transport is asked for', async () => {
      const res = await bearerSignUp()
      expect(res.status).toBe(201)
      expect(sessionCookie(res.setCookies)).toBeNull()
      expect((res.body as { token: string }).token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    })

    it('returns a token from sign-in too', async () => {
      await signUp()
      const res = await server.post(
        '/api/auth/sign-in',
        { email: minh.email, password: minh.password },
        { headers: { 'x-session-transport': 'bearer', 'x-forwarded-for': '10.0.0.1' } },
      )
      expect(res.status).toBe(200)
      expect(sessionCookie(res.setCookies)).toBeNull()
      expect((res.body as { token: string }).token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    })

    it('authenticates /me with Authorization: Bearer', async () => {
      const token = await tokenFrom()
      expect((await meWith(`Bearer ${token}`)).user?.email).toBe(minh.email)
      expect((await meWith(`bearer ${token}`)).user?.email).toBe(minh.email)
    })

    it('treats a malformed Authorization header as no token', async () => {
      const token = await tokenFrom()
      for (const header of [token, `Basic ${token}`, 'Bearer', 'Bearer ', `Bearer${token}`]) {
        expect((await meWith(header)).user).toBeNull()
      }
    })

    it('falls back to the cookie when the Authorization header is malformed', async () => {
      const cookie = sessionCookie((await signUp()).setCookies)!
      const res = await server.get('/api/auth/me', { cookie, headers: { authorization: 'Basic abc' } })
      expect((res.body as { user: { email: string } }).user.email).toBe(minh.email)
    })

    it('sign-out with a bearer token ends that session', async () => {
      const token = await tokenFrom()
      const out = await server.post('/api/auth/sign-out', {}, { headers: { authorization: `Bearer ${token}` } })
      expect(out.status).toBe(204)
      expect((await meWith(`Bearer ${token}`)).user).toBeNull()
    })

    it('an unknown bearer token is signed out, not an error, and clears no cookie', async () => {
      const res = await server.get('/api/auth/me', { headers: { authorization: 'Bearer junk' } })
      expect(res.status).toBe(200)
      expect((res.body as { user: unknown }).user).toBeNull()
      expect(res.setCookies).toEqual([])
    })

    it('keeps the cookie flow unchanged without the header', async () => {
      const res = await signUp()
      expect(sessionCookie(res.setCookies)).not.toBeNull()
      expect(res.body).not.toHaveProperty('token')
    })
  })

  it.each(['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x'])(
    'AC7: a POST with %s is rejected with 415',
    async (contentType) => {
      for (const path of ['sign-up', 'sign-in', 'sign-out']) {
        const res = await server.post(`/api/auth/${path}`, 'email=a@b.co&password=password123', { contentType })
        expect(res.status).toBe(415)
      }
    },
  )

  it('AC7: malformed JSON is a JSON 400', async () => {
    const res = await server.post('/api/auth/sign-in', '{"email":', {})
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: { code: 'bad_request', message: 'Invalid JSON', details: [] } })
  })

  it('AC8: the 6th failed sign-in for one email is a 429, even with the right password', async () => {
    await signUp()
    for (let i = 0; i < 5; i++) {
      expect((await signIn({ email: 'minh@example.com', password: 'wrong-password' }, { ip: `10.1.0.${i}` })).status).toBe(401)
    }
    const res = await signIn({ email: 'minh@example.com', password: 'password123' }, { ip: '10.2.0.1' })
    expect(res.status).toBe(429)
    expect(Number(res.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(res.body).toEqual({ error: { code: 'rate_limited', message: 'Too many attempts. Try again later.', details: [] } })
  })

  it('AC8: a successful sign-in clears the email count', async () => {
    await signUp()
    for (let i = 0; i < 4; i++) await signIn({ email: 'minh@example.com', password: 'wrong-password' })
    expect((await signIn({ email: 'minh@example.com', password: 'password123' })).status).toBe(200)
    for (let i = 0; i < 4; i++) await signIn({ email: 'minh@example.com', password: 'wrong-password' })
    expect((await signIn({ email: 'minh@example.com', password: 'password123' })).status).toBe(200)
  })

  it('AC8: the 11th sign-up from one IP in an hour is a 429', async () => {
    for (let i = 0; i < 10; i++) {
      expect((await signUp({ ...minh, email: `student${i}@example.com` }, '10.9.9.9')).status).toBe(201)
    }
    const res = await signUp({ ...minh, email: 'student10@example.com' }, '10.9.9.9')
    expect(res.status).toBe(429)
    expect(res.headers.get('retry-after')).not.toBeNull()
    expect((await signUp({ ...minh, email: 'other@example.com' }, '10.9.9.8')).status).toBe(201)
  })

  it('AC9: requireUser blocks signed-out requests and lets signed-in ones through', async () => {
    const blocked = await server.get('/api/test/private')
    expect(blocked.status).toBe(401)
    expect(blocked.body).toEqual({ error: { code: 'unauthorized', message: 'Sign in required', details: [] } })

    const cookie = sessionCookie((await signUp()).setCookies)!
    const allowed = await server.get('/api/test/private', { cookie })
    expect(allowed.status).toBe(200)
  })

  it('AC10: deleting a user deletes their sessions', async () => {
    await signUp()
    await pool.query(`delete from app_user where email = lower('MINH@example.com')`)
    expect((await pool.query('select 1 from user_session')).rowCount).toBe(0)
  })

  it('AC11: the migrations can run twice', async () => {
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('migrate'))
  })
})
