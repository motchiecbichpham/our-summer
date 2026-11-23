import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db.js'
import { clock } from '../db/simulation.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type PracticeList } from '../types/practice.js'
import { type Fact, type PracticeSession, type SessionProgress } from '../types/simulation.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'hanoi-study-room'

describe.skipIf(!testUrl)('the simulation against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-11-21T10:00:00Z')

  const newStudent = async (nickname: string) => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
    })
    const header = res.setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const session = async (cookie: string | undefined, qs = '', slug = SLUG) => {
    const res = await server.get(`/api/practice/${slug}/session${qs}`, { cookie })
    return { status: res.status, body: res.body as PracticeSession }
  }
  const tick = (cookie: string, seconds: unknown, slug = SLUG) =>
    server.post(`/api/practice/${slug}/session/tick`, { seconds }, { cookie })
  const save = async (cookie: string, body: Record<string, unknown>) => {
    const res = await server.post(`/api/practice/${SLUG}/session/board`, { seconds: 0, mistakes: 0, ...body }, { cookie })
    return { status: res.status, body: res.body as { progress: SessionProgress; done: boolean } }
  }
  const restart = async (cookie: string) =>
    ((await server.post(`/api/practice/${SLUG}/session/restart`, {}, { cookie })).body as { progress: SessionProgress })
      .progress
  const advance = (seconds: number) => {
    now = new Date(now.getTime() + seconds * 1000)
  }
  const ready = async (nickname = 'Minh') => {
    const cookie = await newStudent(nickname)
    await server.post(`/api/practice/${SLUG}/start`, {}, { cookie })
    const { body } = await session(cookie)
    return { cookie, start: body.start, goal: body.goal }
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-11-21T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: returns the case, devices and facts in each language, and checks access', async () => {
    const minh = await newStudent('Minh')
    expect((await session(undefined)).status).toBe(401)
    expect((await session(minh)).status).toBe(409)
    expect((await session(minh, '', 'no-such-case')).status).toBe(404)
    expect((await session(minh, '?lang=de')).status).toBe(400)

    await server.post('/api/practice/hanoi-study-room/start', {}, { cookie: minh })
    const res = await server.get('/api/practice/hanoi-study-room/session', { cookie: minh })
    expect(res.headers.get('cache-control')).toBe('no-store')
    const hanoi = res.body as PracticeSession
    expect(hanoi.caseStudy).toMatchObject({ slug: 'hanoi-study-room', estimatedMinutes: 45, outputImage: null, kit: { slug: 'butter-bot' } })
    expect(hanoi.devices).toHaveLength(7)
    expect(hanoi.devices[0]).toMatchObject({ slug: 'gas-sensor', kind: 'sensor', quantity: 1, purpose: expect.any(String) })
    expect(hanoi.start.length).toBeGreaterThan(0)
    expect(hanoi.start[0]?.target?.device).toBe('module-panel')
    expect(hanoi.goal.length).toBeGreaterThan(0)
    expect(hanoi.progress).toEqual({
      status: 'in_progress', attempt: 1, board: null, boardVersion: 0, activeSeconds: 0,
      mistakes: 0, bestSeconds: null, attemptFinishedAt: null,
    })
    for (const lang of ['fr', 'vi']) {
      const translated = (await session(minh, `?lang=${lang}`, 'hanoi-study-room')).body
      expect(translated.caseStudy.name).not.toBe(hanoi.caseStudy.name)
      expect(translated.devices[0]?.name).not.toBe(hanoi.devices[0]?.name)
    }


    await pool.query(`update case_study set status = 'draft' where slug = $1`, [SLUG])
    try {
      expect((await session(minh)).status).toBe(404)
    } finally {
      await pool.query(`update case_study set status = 'published' where slug = $1`, [SLUG])
    }
  })

  it('AC1: uses at most 4 queries', async () => {
    const { cookie } = await ready()
    const spy = vi.spyOn(pool, 'query')
    await session(cookie)
    const own = spy.mock.calls.filter(([sql]) => !String(sql).includes('user_session'))
    expect(own.length).toBeLessThanOrEqual(4)
  })

  it('serves start and goal facts in stored order', async () => {
    const { cookie, start, goal } = await ready()
    const reverse = (key: string) =>
      `jsonb_set(practice, '{${key}}', (select jsonb_agg(x order by o desc) from jsonb_array_elements(practice->'${key}') with ordinality t(x, o)))`
    try {
      await pool.query(`update case_study set practice = ${reverse('goal')} where slug = $1`, [SLUG])
      await pool.query(`update case_study set practice = ${reverse('start')} where slug = $1`, [SLUG])
      const { body } = await session(cookie)
      expect(body.goal).toEqual([...goal].reverse())
      expect(body.start).toEqual([...start].reverse())
    } finally {
      await runSqlFiles(pool, await listSqlFiles('seed'))
    }
  })

  it('AC2: tick adds time, never more than the wall clock plus 2 s', async () => {
    const { cookie } = await ready()
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 15 })
    advance(1)
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 18 })
    advance(60)
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 33 })

    expect((await tick(cookie, -1)).status).toBe(400)
    expect((await tick(cookie, 3601)).status).toBe(400)
    const plain = await server.post(`/api/practice/${SLUG}/session/tick`, 'x', { cookie, contentType: 'text/plain' })
    expect(plain.status).toBe(415)
    expect((await tick(await newStudent('Lan'), 15)).status).toBe(409)
  })

  it('AC3: saves the board, moves the version on, and refuses stale versions and bad facts', async () => {
    const { cookie, goal } = await ready()
    const first = await save(cookie, { boardVersion: 0, board: goal.slice(0, 1), seconds: 6, mistakes: 1 })
    expect(first.status).toBe(200)
    expect(first.body.done).toBe(false)
    expect(first.body.progress).toMatchObject({ boardVersion: 1, board: goal.slice(0, 1), activeSeconds: 6, mistakes: 1 })

    const stale = await save(cookie, { boardVersion: 0, board: [] })
    expect(stale.status).toBe(409)
    expect(stale.body.progress.boardVersion).toBe(1)

    const strange: Fact = { action: 'push', subject: { device: 'no-such-device', instance: 1, anchor: 'power' } }
    expect((await save(cookie, { boardVersion: 1, board: [strange] })).status).toBe(400)
    const tooMany: Fact = { action: 'push', subject: { device: 'gas-sensor', instance: 3, anchor: 'power' } }
    expect((await save(cookie, { boardVersion: 1, board: [tooMany] })).status).toBe(400)
    expect((await save(cookie, { boardVersion: 1, board: Array(201).fill(goal[0]) })).status).toBe(400)
    expect((await save(cookie, { boardVersion: 1, board: [{ ...goal[0], action: 'fly' }] })).status).toBe(400)
  })

  it('AC4: a finished board finishes the attempt once; a wrong join is refused (hands-on AC16)', async () => {
    const { cookie, start, goal } = await ready()
    const wrong: Fact = { action: 'push', subject: { device: 'speaker', instance: 1, anchor: 'latch' } }
    const refused = await save(cookie, { boardVersion: 0, board: [...goal, wrong], seconds: 10 })
    expect(refused.status).toBe(400)
    const almost = await save(cookie, { boardVersion: 0, board: goal.slice(1), seconds: 10 })
    expect(almost.body.done).toBe(false)

    advance(100)
    const done = await save(cookie, { boardVersion: 1, board: [...goal, ...start], seconds: 90 })
    expect(done.body.done).toBe(true)
    expect(done.body.progress).toMatchObject({ status: 'finished', activeSeconds: 100, bestSeconds: 100 })
    expect(done.body.progress.attemptFinishedAt).toEqual(expect.any(String))

    advance(30)
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 100 })
    const after = await save(cookie, { boardVersion: 2, board: [], seconds: 5 })
    expect(after.body).toMatchObject({ done: true, progress: { boardVersion: 2, activeSeconds: 100 } })

    const list = (await server.get('/api/practice', { cookie })).body as PracticeList
    expect(list.items[0]).toMatchObject({ status: 'finished', finishedAt: expect.any(String) })
  })

  it('AC5: restart clears the attempt and keeps status, finished_at and the best time', async () => {
    const { cookie, goal } = await ready()
    await save(cookie, { boardVersion: 0, board: goal, seconds: 100 })
    const finishedAt = (await pool.query<{ finished_at: Date }>('select finished_at from case_study_progress')).rows[0]
      ?.finished_at

    const fresh = await restart(cookie)
    expect(fresh).toMatchObject({
      status: 'finished', attempt: 2, board: null, boardVersion: 2, activeSeconds: 0,
      mistakes: 0, bestSeconds: 100, attemptFinishedAt: null,
    })

    advance(500)
    const slower = await save(cookie, { boardVersion: 2, board: goal, seconds: 200 })
    expect(slower.body.progress).toMatchObject({ activeSeconds: 200, bestSeconds: 100 })

    await restart(cookie)
    const faster = await save(cookie, { boardVersion: 4, board: goal, seconds: 40 })
    expect(faster.body.progress).toMatchObject({ attempt: 3, activeSeconds: 40, bestSeconds: 40 })

    const row = (await pool.query<{ finished_at: Date }>('select finished_at from case_study_progress')).rows[0]
    expect(row?.finished_at).toEqual(finishedAt)
  })

  it('AC6: migrations and seeds run twice without changing the facts', async () => {
    const facts = async () =>
      (await pool.query<{ practice: unknown }>('select practice from case_study where slug = $1', [SLUG])).rows[0]
        ?.practice
    const before = await facts()
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('seed'))
    await runSqlFiles(pool, await listSqlFiles('seed'))
    expect(await facts()).toEqual(before)
    expect((before as { goal: unknown[] }).goal.length).toBeGreaterThan(0)
  })
})
