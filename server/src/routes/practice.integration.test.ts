import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type CaseStudyDetail } from '../types/caseStudy.js'
import { type PracticeItem, type PracticeList, type ProgressInfo } from '../types/practice.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'hanoi-study-room'

/** The case study of a practice item; fails the test if the item is an experiment. */
const caseOf = (item: PracticeItem | undefined) => {
  if (item?.type !== 'case_study') throw new Error(`Expected a case study item, got ${item?.type}`)
  return item.caseStudy
}

describe.skipIf(!testUrl)('practice against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const newStudent = async (nickname: string) => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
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
  const openedAt = (slug: string, iso: string) =>
    pool.query(
      `update case_study_progress set last_opened_at = $2
        where case_study_id = (select id from case_study where slug = $1)`,
      [slug, iso],
    )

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

  it('AC1: lists started cases with counts and no-store', async () => {
    const minh = await newStudent('Minh')
    expect((await list(minh)).body).toEqual({ items: [], counts: { all: 0, inProgress: 0, finished: 0 } })

    await start(SLUG, minh)
    await openedAt(SLUG, '2026-11-21T10:00:00Z')

    const res = await server.get('/api/practice', { cookie: minh })
    expect(res.headers.get('cache-control')).toBe('no-store')
    const body = res.body as PracticeList
    expect(body.items.map((i) => [caseOf(i).slug, i.status])).toEqual([[SLUG, 'in_progress']])
    expect(body.counts).toEqual({ all: 1, inProgress: 1, finished: 0 })
    expect(body.items[0]).toMatchObject({
      lastOpenedAt: '2026-11-21T10:00:00.000Z',
      finishedAt: null,
      caseStudy: { kit: { slug: 'butter-bot' } },
    })
    expect(caseOf(body.items[0]).devices.length).toBeGreaterThan(0)

    await finish(SLUG, minh)
    const done = (await list(minh)).body
    expect(done.counts).toEqual({ all: 1, inProgress: 0, finished: 1 })
    expect(done.items[0]?.finishedAt).toEqual(expect.any(String))

    const lan = await newStudent('Lan')
    expect((await list(lan)).body.counts.all).toBe(0)
  })

  it('AC1: returns case content in the requested language, and validates lang', async () => {
    const minh = await newStudent('Minh')
    await start('hanoi-study-room', minh)
    const en = caseOf((await list(minh, '?lang=en')).body.items[0]).name
    for (const lang of ['fr', 'vi']) {
      const name = caseOf((await list(minh, `?lang=${lang}`)).body.items[0]).name
      expect(name).toBeTruthy()
      expect(name).not.toBe(en)
    }
    expect((await list(minh, '?lang=de')).status).toBe(400)
  })

  it('AC1: hides cases that became drafts, in items and counts', async () => {
    const minh = await newStudent('Minh')
    await finish(SLUG, minh)
    await pool.query(`update case_study set status = 'draft' where slug = $1`, [SLUG])
    const { body } = await list(minh)
    expect(body.items).toEqual([])
    expect(body.counts).toEqual({ all: 0, inProgress: 0, finished: 0 })
  })

  it('AC2: start creates one in_progress row, then only moves last_opened_at', async () => {
    const minh = await newStudent('Minh')
    const first = await start(SLUG, minh)
    expect(first.status).toBe(200)
    const info = first.body as ProgressInfo
    expect(info).toMatchObject({ status: 'in_progress', finishedAt: null })

    await openedAt(SLUG, '2026-01-01T00:00:00Z')
    const again = (await start(SLUG, minh)).body as ProgressInfo
    expect(again.startedAt).toBe(info.startedAt)
    expect(again.lastOpenedAt > '2026-01-01T00:00:00.000Z').toBe(true)

    const rows = await pool.query('select count(*)::int as n from case_study_progress')
    expect(rows.rows[0]).toEqual({ n: 1 })
  })

  it('AC2: finish sets finished_at once, and start keeps a finished case finished', async () => {
    const minh = await newStudent('Minh')
    await start(SLUG, minh)
    const done = (await finish(SLUG, minh)).body as ProgressInfo
    expect(done.status).toBe('finished')
    expect(done.finishedAt).toEqual(expect.any(String))

    const twice = (await finish(SLUG, minh)).body as ProgressInfo
    expect(twice.finishedAt).toBe(done.finishedAt)

    const reopened = (await start(SLUG, minh)).body as ProgressInfo
    expect(reopened).toMatchObject({ status: 'finished', finishedAt: done.finishedAt })

    const lan = await newStudent('Lan')
    expect(((await finish(SLUG, lan)).body as ProgressInfo).status).toBe('finished')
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

  it('AC3: the detail page has a real learnerCount and the student\'s myStatus', async () => {
    const detail = async (cookie?: string) =>
      (await server.get(`/api/case-studies/${SLUG}`, { cookie })).body as CaseStudyDetail

    expect(await detail()).toMatchObject({ learnerCount: 0, myStatus: null })
    const minh = await newStudent('Minh')
    const lan = await newStudent('Lan')
    await start(SLUG, minh)
    expect(await detail(minh)).toMatchObject({ learnerCount: 1, myStatus: 'in_progress' })
    expect(await detail(lan)).toMatchObject({ learnerCount: 1, myStatus: null })

    await finish(SLUG, lan)
    expect(await detail(lan)).toMatchObject({ learnerCount: 2, myStatus: 'finished' })
    expect(await detail()).toMatchObject({ learnerCount: 2, myStatus: null })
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
