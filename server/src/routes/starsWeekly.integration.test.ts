import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { BENCHES } from '../lab/fixtures.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type LabProgress } from '../types/labPractice.js'
import { type WeeklyStars } from '../types/stars.js'

// docs/specs/mobile-achievements.md: T-3, T-4, T-5 and the daily time of every kind of save.
const testUrl = process.env.TEST_DATABASE_URL
const PARIS = 'Europe/Paris'
const LAB = '/api/lab-practice/mini-volcano'
const bench = (name: string) => BENCHES.find((b) => b.name === name)!.bench

describe.skipIf(!testUrl)('GET /api/stars/weekly against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  // A Thursday, 11:00 in Paris.
  let now = new Date('2026-12-24T10:00:00Z')
  const advance = (seconds: number) => {
    now = new Date(now.getTime() + seconds * 1000)
  }

  const newStudent = async (nickname: string) => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
      ageGroup: 'secondary',
    })
    const cookie = res.setCookies.find((c) => c.startsWith('os_session='))?.split(';')[0]
    if (!cookie) throw new Error('No session cookie')
    return cookie
  }
  const ready = async (nickname = 'Minh') => {
    const cookie = await newStudent(nickname)
    await server.post(`${LAB}/start`, {}, { cookie })
    return cookie
  }
  const raw = (cookie?: string, qs = `?tz=${PARIS}`) => server.get(`/api/stars/weekly${qs}`, { cookie })
  const weekly = async (cookie: string, week = 'this', tz = PARIS) => {
    const res = await raw(cookie, `?week=${week}&tz=${tz}`)
    expect(res.status).toBe(200)
    return (res.body as { data: WeeklyStars }).data
  }
  const tick = (cookie: string, seconds: number) => server.post(`${LAB}/session/tick`, { seconds }, { cookie })
  const finish = async (cookie: string, seconds = 0) => {
    const session = (await server.get(`${LAB}/session`, { cookie })).body as { progress: LabProgress }
    const body = { benchVersion: session.progress.benchVersion, bench: bench('the volcano'), seconds }
    return { body, res: await server.post(`${LAB}/session/bench`, body, { cookie }) }
  }
  const userId = async (nickname: string) =>
    (await pool.query<{ id: number }>('select id from app_user where nickname = $1', [nickname])).rows[0]!.id

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-12-24T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC-1, AC-2: returns exact totals and 7 days for this week and last week', async () => {
    const minh = await ready()
    const id = await userId('Minh')
    const time = (at: string, seconds: number) =>
      pool.query('insert into study_time (user_id, slot, seconds) values ($1, $2, $3)', [id, at, seconds])
    const award = (slug: string, name: string, stars: number, at: string) =>
      pool.query(
        `insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at) values ($1, 'experiment', $2, $3, $4, $5)`,
        [id, slug, name, stars, at],
      )
    await time('2026-12-21T09:00:00Z', 93 * 60)
    await time('2026-12-24T09:00:00Z', 42 * 60)
    await time('2026-12-16T09:00:00Z', 600)
    await award('mini-volcano', 'first', 100, '2026-12-21T09:00:00Z')
    await award('rainbow-milk', 'first', 50, '2026-12-22T09:00:00Z')
    await award('elephant-toothpaste', 'first', 100, '2026-12-16T09:00:00Z')

    const thisWeek = await weekly(minh)
    expect(thisWeek).toMatchObject({ weekStart: '2026-12-21', studySeconds: 135 * 60, starsEarned: 150, missionsFinished: 2 })
    expect(thisWeek.days.map((d) => d.seconds)).toEqual([93 * 60, 0, 0, 42 * 60, 0, 0, 0])
    const lastWeek = await weekly(minh, 'last')
    expect(lastWeek).toMatchObject({ weekStart: '2026-12-14', studySeconds: 600, starsEarned: 100, missionsFinished: 1 })
    expect(lastWeek.days).toHaveLength(7)
  })

  it('AC-4, AC-9: a repeated save, a restart or a removed mission change nothing', async () => {
    const minh = await ready()
    await tick(minh, 300)
    advance(300)
    const { body, res } = await finish(minh, 300)
    expect((res.body as { done: boolean }).done).toBe(true)
    const before = await weekly(minh)
    expect(before).toMatchObject({ studySeconds: 600, starsEarned: 150, missionsFinished: 1 })

    advance(60)
    await server.post(`${LAB}/session/bench`, { ...body, seconds: 60 }, { cookie: minh })
    await tick(minh, 60)
    expect(await weekly(minh)).toEqual(before)

    await server.post(`${LAB}/session/restart`, {}, { cookie: minh })
    expect(await weekly(minh)).toEqual(before)

    await pool.query(`delete from experiment where slug = 'mini-volcano'`)
    try {
      expect(await weekly(minh)).toEqual(before)
    } finally {
      await runSqlFiles(pool, await listSqlFiles('seed'))
    }
  })

  it('BR-2, BR-5: time is capped, a stale save adds none, and a replay is not another finish', async () => {
    const minh = await ready()
    await tick(minh, 10)
    advance(10)
    await tick(minh, 3000)
    expect((await weekly(minh)).studySeconds).toBe(22)
    await server.post(`${LAB}/session/bench`, { benchVersion: 9, bench: bench('the volcano'), seconds: 5 }, { cookie: minh })
    expect((await weekly(minh)).studySeconds).toBe(22)
    await finish(minh)
    await server.post(`${LAB}/session/restart`, {}, { cookie: minh })
    await finish(minh, 5)
    expect(await weekly(minh)).toMatchObject({ studySeconds: 27, missionsFinished: 1 })
  })

  it('AC-8: time either side of local midnight is on its local day, in the zone asked for', async () => {
    const minh = await ready()
    now = new Date('2026-12-23T22:59:30Z')
    await tick(minh, 30)
    advance(60)
    await tick(minh, 40)
    const paris = await weekly(minh)
    expect(paris.days.slice(2, 4).map((d) => d.seconds)).toEqual([30, 40])
    const saigon = await weekly(minh, 'this', 'Asia/Ho_Chi_Minh')
    expect(saigon.days.slice(2, 4).map((d) => d.seconds)).toEqual([0, 70])
  })

  it('FR-2: AI lesson ticks and saves count too', async () => {
    const minh = await newStudent('Minh')
    const base = '/api/ai-practice/what-can-ai-do'
    await server.post(`${base}/start`, {}, { cookie: minh })
    await server.post(`${base}/session/tick`, { seconds: 20 }, { cookie: minh })
    advance(30)
    const saved = await server.post(
      `${base}/session/state`,
      { stateVersion: 0, state: { mode: 'sort', placed: [] }, seconds: 30 },
      { cookie: minh },
    )
    expect(saved.status).toBe(200)
    expect((await weekly(minh)).studySeconds).toBe(50)
  })

  it('AC-11: only the student’s own data; deleting the account deletes its time', async () => {
    const minh = await ready('Minh')
    const lan = await ready('Lan')
    await tick(minh, 100)
    expect((await weekly(lan)).studySeconds).toBe(0)
    expect((await weekly(minh)).studySeconds).toBe(100)
    await pool.query(`delete from app_user where nickname = 'Minh'`)
    expect((await pool.query('select 1 from study_time')).rowCount).toBe(0)
  })

  it('401 signed out; 400 for a bad week or a bad or missing tz; this week by default', async () => {
    expect((await raw()).status).toBe(401)
    const minh = await ready()
    for (const qs of ['', '?tz=Mars/Base', '?tz=%2B07:00', '?tz=UTC&tz=UTC', '?tz=UTC&week=next']) {
      expect((await raw(minh, qs)).status, qs).toBe(400)
    }
    const res = await raw(minh)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect((res.body as { data: WeeklyStars }).data.weekStart).toBe('2026-12-21')
  })
})
