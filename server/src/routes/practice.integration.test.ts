import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type PracticeList } from '../types/practice.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'hanoi-study-room'

describe.skipIf(!testUrl)('practice against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const newStudent = async (nickname: string) => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
      ageGroup: 'secondary',
    })
    expect(res.status).toBe(201)
    const header = res.setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const start = (slug: string, cookie?: string) =>
    server.post(`/api/practice/${slug}/start`, {}, { cookie })
  const finish = (slug: string, cookie?: string) =>
    server.post(`/api/practice/${slug}/finish`, {}, { cookie })
  const list = async (cookie: string, qs = '') => {
    const res = await server.get(`/api/practice${qs}`, { cookie })
    return { status: res.status, body: res.body as PracticeList }
  }
  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    await pool.query(`update case_study set status = 'published' where slug = $1`, [SLUG])
  })

  afterAll(async () => {
    await pool.query(`update case_study set status = 'published' where slug = $1`, [SLUG])
    await server?.close()
    await pool.end()
  })

  it('AC1: needs a session', async () => {
    expect((await server.get('/api/practice')).status).toBe(401)
    expect((await start(SLUG)).status).toBe(401)
    expect((await finish(SLUG)).status).toBe(401)
  })

  it('AC1: hides cases that became drafts, in items and counts', async () => {
    const minh = await newStudent('Minh')
    await finish(SLUG, minh)
    await pool.query(`update case_study set status = 'draft' where slug = $1`, [SLUG])
    const { body } = await list(minh)
    expect(body.items).toEqual([])
    expect(body.counts).toEqual({ all: 0, inProgress: 0, finished: 0 })
  })

  it('AC2: unknown, malformed and draft slugs are 404; non-JSON is 415', async () => {
    const minh = await newStudent('Minh')
    for (const slug of ['no-such-case', 'Bad_Slug']) {
      expect((await start(slug, minh)).status).toBe(404)
      expect((await finish(slug, minh)).status).toBe(404)
    }
    await pool.query(`update case_study set status = 'draft' where slug = $1`, [SLUG])
    expect((await start(SLUG, minh)).status).toBe(404)
    expect((await finish(SLUG, minh)).status).toBe(404)
    await pool.query(`update case_study set status = 'published' where slug = $1`, [SLUG])

    const plain = await server.post(`/api/practice/${SLUG}/start`, 'x', {
      cookie: minh,
      contentType: 'text/plain',
    })
    expect(plain.status).toBe(415)
  })

  it('AC4: deleting a student deletes their progress; migrate runs twice', async () => {
    const minh = await newStudent('Minh')
    await start(SLUG, minh)
    await pool.query(`delete from app_user where email = 'minh@example.com'`)
    const rows = await pool.query('select count(*)::int as n from case_study_progress')
    expect(rows.rows[0]).toEqual({ n: 0 })

    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('migrate'))
  })
})
