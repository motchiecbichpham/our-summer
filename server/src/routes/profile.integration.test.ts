import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type Profile } from '../types/user.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'mini-volcano'
const PASSWORD = 'password123'

describe.skipIf(!testUrl)('profile against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const cookieFrom = (setCookies: string[]) => {
    const header = setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const signUp = async (nickname: string, email = `${nickname.toLowerCase()}@example.com`) => {
    const res = await server.post('/api/auth/sign-up', { nickname, email, password: PASSWORD, lang: 'vi', ageGroup: 'secondary' })
    expect(res.status).toBe(201)
    return cookieFrom(res.setCookies)
  }
  const signIn = (email: string, password: string) => server.post('/api/auth/sign-in', { email, password })
  const me = async (cookie: string) => ((await server.get('/api/auth/me', { cookie })).body as { user: unknown }).user
  const profileOf = (body: unknown) => (body as { profile: Profile }).profile

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: every route needs a session, and writes need JSON', async () => {
    expect((await server.get('/api/profile')).status).toBe(401)
    expect((await server.patch('/api/profile', { nickname: 'X' })).status).toBe(401)
    for (const path of ['email', 'password', 'delete']) {
      expect((await server.post(`/api/profile/${path}`, {})).status).toBe(401)
    }

    const cookie = await signUp('Minh')
    const plain = { cookie, contentType: 'text/plain' }
    expect((await server.patch('/api/profile', 'x', plain)).status).toBe(415)
    for (const path of ['email', 'password', 'delete']) {
      expect((await server.post(`/api/profile/${path}`, 'x', plain)).status).toBe(415)
    }
  })

  it('AC2: GET returns the profile with no-store and never the hash', async () => {
    const cookie = await signUp('Minh')
    const res = await server.get('/api/profile', { cookie })
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')
    const profile = profileOf(res.body)
    expect(profile).toMatchObject({ id: 1, nickname: 'Minh', email: 'minh@example.com', preferredLang: 'vi' })
    expect(new Date(profile.createdAt).getTime()).toBeGreaterThan(Date.now() - 60_000)
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i)
  })

  it('AC3: PATCH changes the nickname and the language', async () => {
    const cookie = await signUp('Minh')
    const res = await server.patch('/api/profile', { nickname: '  Minh Anh ' }, { cookie })
    expect(res.status).toBe(200)
    expect(profileOf(res.body)).toMatchObject({ nickname: 'Minh Anh', preferredLang: 'vi' })

    const both = await server.patch('/api/profile', { nickname: 'An', lang: 'fr' }, { cookie })
    expect(profileOf(both.body)).toMatchObject({ nickname: 'An', preferredLang: 'fr' })
    expect(await me(cookie)).toMatchObject({ nickname: 'An', preferredLang: 'fr' })
  })

  it.each([
    [{}, undefined],
    [{ nickname: '' }, 'nickname'],
    [{ nickname: 'x'.repeat(41) }, 'nickname'],
    [{ lang: 'de' }, 'lang'],
  ])('AC3: PATCH %o is a 422 with field %s', async (body, field) => {
    const cookie = await signUp('Minh')
    const res = await server.patch('/api/profile', body, { cookie })
    expect(res.status).toBe(422)
    expect(res.body).toMatchObject({
      error: { code: 'validation_failed', details: field ? [{ field, code: 'invalid' }] : [] },
    })
  })

  it('PATCH sets and changes the age range, without the current password', async () => {
    const cookie = await signUp('Minh')
    await pool.query('update app_user set age_group = null')
    expect(profileOf((await server.get('/api/profile', { cookie })).body).ageGroup).toBeNull()

    const set = await server.patch('/api/profile', { ageGroup: 'primary' }, { cookie })
    expect(set.status).toBe(200)
    expect(profileOf(set.body)).toMatchObject({ ageGroup: 'primary', nickname: 'Minh', preferredLang: 'vi' })

    const changed = await server.patch('/api/profile', { ageGroup: 'high_school' }, { cookie })
    expect(profileOf(changed.body).ageGroup).toBe('high_school')
    expect(await me(cookie)).toMatchObject({ ageGroup: 'high_school' })

    const bad = await server.patch('/api/profile', { ageGroup: 'adult' }, { cookie })
    expect(bad.status).toBe(422)
    expect(bad.body).toMatchObject({ error: { details: [{ field: 'ageGroup', code: 'invalid' }] } })
  })

  it('POST /tour marks the tour done once, keeping the first time', async () => {
    expect((await server.post('/api/profile/tour', {})).status).toBe(401)
    const cookie = await signUp('Minh')
    expect(await me(cookie)).toMatchObject({ tourDoneAt: null })
    expect((await server.post('/api/profile/tour', 'x', { cookie, contentType: 'text/plain' })).status).toBe(415)

    const first = await server.post('/api/profile/tour', {}, { cookie })
    expect(first.status).toBe(200)
    const doneAt = profileOf(first.body).tourDoneAt
    expect(new Date(doneAt!).getTime()).toBeGreaterThan(Date.now() - 60_000)
    expect(await me(cookie)).toMatchObject({ tourDoneAt: doneAt })

    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(profileOf((await server.post('/api/profile/tour', {}, { cookie })).body).tourDoneAt).toBe(doneAt)
  })

  it('AC4: changing the email checks the password and uniqueness', async () => {
    const cookie = await signUp('Minh')
    await signUp('Lea')

    const wrong = await server.post('/api/profile/email', { email: 'new@example.com', currentPassword: 'nope-nope' }, { cookie })
    expect(wrong.status).toBe(403)
    expect(wrong.body).toEqual({ error: { code: 'forbidden', message: 'Current password is wrong', details: [{ field: 'currentPassword', message: 'Current password is wrong', code: 'incorrect' }] } })

    const taken = await server.post('/api/profile/email', { email: 'LEA@example.com', currentPassword: PASSWORD }, { cookie })
    expect(taken.status).toBe(409)
    expect(taken.body).toEqual({ error: { code: 'conflict', message: 'Email already registered', details: [{ field: 'email', message: 'Email already registered', code: 'taken' }] } })

    const invalid = await server.post('/api/profile/email', { email: 'nope', currentPassword: PASSWORD }, { cookie })
    expect(invalid.status).toBe(422)
    expect(invalid.body).toMatchObject({ error: { details: [{ field: 'email', code: 'invalid' }] } })

    const same = await server.post('/api/profile/email', { email: 'minh@example.com', currentPassword: PASSWORD }, { cookie })
    expect(same.status).toBe(200)
    expect(profileOf(same.body).email).toBe('minh@example.com')

    const ok = await server.post('/api/profile/email', { email: ' New@Example.com ', currentPassword: PASSWORD }, { cookie })
    expect(ok.status).toBe(200)
    expect(profileOf(ok.body).email).toBe('new@example.com')

    expect((await signIn('new@example.com', PASSWORD)).status).toBe(200)
    expect((await signIn('minh@example.com', PASSWORD)).status).toBe(401)
  })

  it('AC5: changing the password signs out the other sessions only', async () => {
    const cookie = await signUp('Minh')
    const other = cookieFrom((await signIn('minh@example.com', PASSWORD)).setCookies)
    expect(await me(other)).not.toBeNull()

    const wrong = await server.post('/api/profile/password', { currentPassword: 'nope-nope', newPassword: 'newpass123' }, { cookie })
    expect(wrong.status).toBe(403)
    expect(wrong.body).toMatchObject({ error: { details: [{ field: 'currentPassword', code: 'incorrect' }] } })

    const invalid = await server.post('/api/profile/password', { currentPassword: PASSWORD, newPassword: 'short' }, { cookie })
    expect(invalid.status).toBe(422)
    expect(invalid.body).toMatchObject({ error: { details: [{ field: 'password', code: 'invalid' }] } })

    const ok = await server.post('/api/profile/password', { currentPassword: PASSWORD, newPassword: 'newpass123' }, { cookie })
    expect(ok.status).toBe(200)
    expect(profileOf(ok.body).nickname).toBe('Minh')

    expect(await me(cookie)).toMatchObject({ nickname: 'Minh' })
    expect(await me(other)).toBeNull()
    expect((await signIn('minh@example.com', PASSWORD)).status).toBe(401)
    expect((await signIn('minh@example.com', 'newpass123')).status).toBe(200)
  })

  it('AC5: the new password may equal the old one', async () => {
    const cookie = await signUp('Minh')
    const res = await server.post('/api/profile/password', { currentPassword: PASSWORD, newPassword: PASSWORD }, { cookie })
    expect(res.status).toBe(200)
  })

  it('AC6: deleting the account removes the user, sessions and progress', async () => {
    const cookie = await signUp('Minh')
    const lea = await signUp('Lea')
    expect((await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie })).status).toBe(200)
    expect((await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie: lea })).status).toBe(200)

    const wrong = await server.post('/api/profile/delete', { password: 'nope-nope' }, { cookie })
    expect(wrong.status).toBe(403)
    expect(wrong.body).toMatchObject({ error: { details: [{ field: 'password', code: 'incorrect' }] } })

    const res = await server.post('/api/profile/delete', { password: PASSWORD }, { cookie })
    expect(res.status).toBe(204)
    expect(res.setCookies.find((c) => c.startsWith('os_session='))).toMatch(/Expires=Thu, 01 Jan 1970/)

    const users = await pool.query<{ email: string }>('select email from app_user')
    expect(users.rows.map((r) => r.email)).toEqual(['lea@example.com'])
    const sessions = await pool.query('select 1 from user_session where user_id = 1')
    expect(sessions.rowCount).toBe(0)
    const progress = await pool.query<{ user_id: number }>('select user_id from experiment_progress')
    expect(progress.rows.map((r) => r.user_id)).toEqual([2])

    expect(await me(cookie)).toBeNull()
    expect((await server.get('/api/profile', { cookie })).status).toBe(401)
  })

  it('AC7: the 6th wrong current password in 15 minutes is a 429 with Retry-After', async () => {
    const cookie = await signUp('Minh')
    const attempt = () => server.post('/api/profile/delete', { password: 'nope-nope' }, { cookie })
    for (let i = 0; i < 5; i++) expect((await attempt()).status).toBe(403)
    const res = await attempt()
    expect(res.status).toBe(429)
    expect(Number(res.headers.get('retry-after'))).toBeGreaterThan(0)

    const email = await server.post('/api/profile/email', { email: 'x@example.com', currentPassword: PASSWORD }, { cookie })
    expect(email.status).toBe(429)
    expect((await signIn('minh@example.com', PASSWORD)).status).toBe(429)
  })

  it('AC7: a correct current password clears the count', async () => {
    const cookie = await signUp('Minh')
    const wrong = () => server.post('/api/profile/delete', { password: 'nope-nope' }, { cookie })
    for (let i = 0; i < 4; i++) expect((await wrong()).status).toBe(403)
    const ok = await server.post('/api/profile/password', { currentPassword: PASSWORD, newPassword: PASSWORD }, { cookie })
    expect(ok.status).toBe(200)
    for (let i = 0; i < 5; i++) expect((await wrong()).status).toBe(403)
  })
})
