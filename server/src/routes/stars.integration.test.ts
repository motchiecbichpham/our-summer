import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { BENCHES } from '../lab/fixtures.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type LabProgress } from '../types/labPractice.js'
import { type StarResult, type StarSummary } from '../types/stars.js'

// docs/specs/achievements.md, acceptance criteria 1–8, through the real bench save route on the mini volcano.
// There are no seeded cases right now: the case tests run only once a published case is seeded (no fake case).
const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'mini-volcano'
const bench = (name: string) => BENCHES.find((b) => b.name === name)!.bench
const THRESHOLDS = [0, 100, 250, 400, 600, 850, 1200, 1600]

type SaveBody = { progress: LabProgress; done: boolean; stars?: StarResult }

describe.skipIf(!testUrl)('Summer Stars against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-11-27T10:00:00Z')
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
    const header = res.setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const base = `/api/lab-practice/${SLUG}`
  const save = async (cookie: string, benchVersion: number, facts: unknown, seconds = 0, qs = '') => {
    const res = await server.post(`${base}/session/bench${qs}`, { benchVersion, bench: facts, seconds }, { cookie })
    return { status: res.status, body: res.body as SaveBody }
  }
  const version = async (cookie: string) =>
    ((await server.get(`${base}/session`, { cookie })).body as { progress: LabProgress }).progress.benchVersion
  /** Plays one attempt: optional wrong benches first (one mistake each), then the finished volcano after `seconds`. */
  const play = async (cookie: string, { seconds = 60, wrong = [] as string[], qs = '' } = {}) => {
    let v = await version(cookie)
    for (const name of wrong) {
      advance(1)
      v = (await save(cookie, v, bench(name), 1)).body.progress.benchVersion
    }
    advance(seconds)
    return save(cookie, v, bench('the volcano'), seconds, qs)
  }
  const restart = (cookie: string) => server.post(`${base}/session/restart`, {}, { cookie })
  const ready = async (nickname = 'Minh') => {
    const cookie = await newStudent(nickname)
    await server.post(`${base}/start`, {}, { cookie })
    return cookie
  }
  const summary = async (cookie: string | undefined, qs = '') => {
    const res = await server.get(`/api/stars${qs}`, { cookie })
    return { status: res.status, body: res.body as StarSummary, headers: res.headers }
  }
  const awardRows = async () =>
    (await pool.query<{ award: string; stars: number }>('select award, stars from star_award order by award')).rows

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-11-27T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: a first finished lab with mistakes earns first (100); with none, first + clean', async () => {
    const minh = await ready('Minh')
    const res = await play(minh, { wrong: ['vinegar before the soap and colour', 'too much soap'] })
    expect(res.status).toBe(200)
    expect(res.body.progress.mistakes).toBe(2)
    expect(res.body.stars).toMatchObject({
      awards: [{ kind: 'first', stars: 100, contentKind: 'experiment', contentSlug: SLUG, contentTitle: 'Mini volcano' }],
      totalBefore: 0,
      totalAfter: 100,
      levelBefore: 1,
      levelAfter: 2,
    })

    const lan = await ready('Lan')
    const clean = (await play(lan, { qs: '?lang=fr' })).body.stars
    expect(clean?.awards.map((a) => [a.kind, a.stars])).toEqual([['first', 100], ['clean', 50]])
    expect(clean?.awards[0]?.contentTitle).toBe('Mini volcan')
    expect(clean).toMatchObject({ totalAfter: 150, levelAfter: 2 })
  })

  it('AC1: a save that does not finish has no stars, and a bad lang is refused', async () => {
    const minh = await ready()
    const res = await save(minh, 0, bench('set up'))
    expect(res.body.done).toBe(false)
    expect(res.body).not.toHaveProperty('stars')
    expect((await save(minh, 1, bench('set up'), 0, '?lang=de')).status).toBe(400)
  })

  it('AC2: after Start again, a clean run earns clean only if it was never earned', async () => {
    const minh = await ready()
    await play(minh, { wrong: ['too much soap'] })
    await restart(minh)
    const second = (await play(minh, { seconds: 60 })).body.stars
    expect(second?.awards.map((a) => a.kind)).toEqual(['clean'])
    await restart(minh)
    expect((await play(minh, { seconds: 60 })).body.stars?.awards).toEqual([])
  })

  it('AC3: a replay at ≤ 90% of the best earns faster, three times at most; 95% earns nothing but sets the best', async () => {
    const minh = await ready()
    await play(minh, { seconds: 100, wrong: ['too much soap'] })
    await restart(minh)
    const near = await play(minh, { seconds: 95, wrong: ['too much soap'] })
    expect(near.body.stars?.awards).toEqual([])
    expect(near.body.progress.bestSeconds).toBe(96)

    const kinds: string[][] = []
    for (const seconds of [85, 76, 68, 61]) {
      await restart(minh)
      const res = await play(minh, { seconds, wrong: ['too much soap'] })
      kinds.push(res.body.stars?.awards.map((a) => `${a.kind}:${a.stars}`) ?? [])
    }
    // The wrong bench adds a second to each time: bests 101, 96, then 86, 77, 69 (each ≤ 90% of the one before).
    expect(kinds).toEqual([['faster:25'], ['faster:25'], ['faster:25'], []])
    expect((await awardRows()).map((r) => r.award)).toEqual(['faster-1', 'faster-2', 'faster-3', 'first'])
  })

  it('AC4: saving again after finishing, or from a second tab, returns no stars and inserts nothing', async () => {
    const minh = await ready()
    const done = await play(minh)
    expect(done.body.stars?.awards).toHaveLength(2)
    const again = await save(minh, done.body.progress.benchVersion, bench('the volcano'))
    expect(again.body.done).toBe(true)
    expect(again.body).not.toHaveProperty('stars')
    const stale = await save(minh, 0, bench('the volcano'))
    expect(stale.body).not.toHaveProperty('stars')
    expect(await awardRows()).toHaveLength(2)
  })

  it('AC5: GET /api/stars returns the total, the level at each boundary, the levels in lang and the latest 10', async () => {
    const minh = await ready()
    const empty = await summary(minh)
    expect(empty.status).toBe(200)
    expect(empty.headers.get('cache-control')).toBe('no-store')
    expect(empty.body).toMatchObject({ total: 0, level: 1, recent: [] })
    expect(empty.body.levels.map((l) => l.minStars)).toEqual(THRESHOLDS)
    expect(empty.body.levels[0]).toMatchObject({ level: 1, name: 'Wind-up Mouse', tagline: 'Just wound up and ready to go.' })
    expect(empty.body.levels[0]?.imageUrl).toMatch(/^\/api\/device-hub\/toy-wind-up-mouse\/images\/front-right\?v=/)
    expect((await server.getBytes(empty.body.levels[0]!.imageUrl)).status).toBe(200)

    const vi_ = await summary(minh, '?lang=vi')
    expect(vi_.body.levels[1]?.tagline).not.toBe(empty.body.levels[1]?.tagline)
    expect(vi_.body.levels[1]?.name).not.toBe(empty.body.levels[1]?.name)
    expect((await summary(minh, '?lang=de')).status).toBe(400)

    const userId = (await pool.query<{ id: number }>('select id from app_user')).rows[0]!.id
    const setTotal = async (total: number) => {
      await pool.query('delete from star_award where user_id = $1', [userId])
      await pool.query(
        `insert into star_award (user_id, content_kind, content_slug, award, stars) values ($1, 'experiment', $2, 'first', $3)`,
        [userId, SLUG, total],
      )
      return (await summary(minh)).body.level
    }
    const levels: number[] = []
    for (const t of THRESHOLDS.slice(1)) levels.push(await setTotal(t - 1), await setTotal(t))
    expect(levels).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8])

    // English fallback for a missing translation.
    await pool.query(`update star_level set translations = translations #- '{vi,tagline}' where level = 3`)
    try {
      expect((await summary(minh, '?lang=vi')).body.levels[2]?.tagline).toBe('Steady through the bubbles.')
    } finally {
      await runSqlFiles(pool, await listSqlFiles('seed'))
    }

    await pool.query('delete from star_award')
    const slugs = ['mini-volcano', 'red-cabbage-indicator', 'elephant-toothpaste', 'rainbow-milk']
    for (const [i, slug] of slugs.entries()) {
      for (const [j, award] of ['first', 'clean', 'faster-1'].entries()) {
        await pool.query(
          `insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at)
           values ($1, 'experiment', $2, $3, 10, $4)`,
          [userId, slug, award, new Date(Date.UTC(2026, 10, 1 + i, j))],
        )
      }
    }
    const full = (await summary(minh)).body
    expect(full.total).toBe(120)
    expect(full.recent).toHaveLength(10)
    expect(full.recent[0]).toMatchObject({ contentSlug: 'rainbow-milk', kind: 'faster' })
    expect(full.recent.map((a) => a.awardedAt)).toEqual([...full.recent.map((a) => a.awardedAt)].sort().reverse())
  })

  it('AC6: removing a lab keeps its awards with a null title; deleting the account removes them', async () => {
    const minh = await ready()
    await play(minh)
    await pool.query(`update star_award set content_slug = 'a-removed-lab'`)
    const after = (await summary(minh)).body
    expect(after.total).toBe(150)
    expect(after.recent.every((a) => a.contentTitle === null)).toBe(true)

    await pool.query('delete from app_user')
    expect(await awardRows()).toEqual([])
  })

  it('AC7: the migration and seeds run twice; the backfill gives first and current-attempt clean, without duplicates', async () => {
    const minh = await ready('Minh')
    const lan = await ready('Lan')
    await play(minh)
    await play(lan, { wrong: ['too much soap'] })
    // As if they had finished before stars existed.
    await pool.query('delete from star_award')
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('seed'))
    const rows = (
      await pool.query<{ nickname: string; award: string; stars: number; backfilled: boolean }>(
        `select u.nickname, a.award, a.stars, a.backfilled from star_award a join app_user u on u.id = a.user_id
          order by u.nickname, a.award`,
      )
    ).rows
    expect(rows).toEqual([
      { nickname: 'Lan', award: 'first', stars: 100, backfilled: true },
      { nickname: 'Minh', award: 'clean', stars: 50, backfilled: true },
      { nickname: 'Minh', award: 'first', stars: 100, backfilled: true },
    ])
    expect((await pool.query('select count(*)::int as n from star_level')).rows[0]).toEqual({ n: 8 })
    // Backfilled awards are only part of the total: the next save of a finished attempt still celebrates nothing.
    expect((await save(minh, 0, bench('the volcano'))).body).not.toHaveProperty('stars')
  })

  it('AC8: /api/stars needs a session', async () => {
    expect((await summary(undefined)).status).toBe(401)
  })

  const hasCase = async () =>
    ((await pool.query(`select count(*)::int as n from case_study where status = 'published'`)).rows[0] as { n: number }).n > 0

  it('AC1 (case): a first finished case earns 150, once a case is seeded', async (ctx) => {
    if (!(await hasCase())) ctx.skip()
    // Written against the case routes, as for the lab above; filled in when a case is seeded again.
    const { rows } = await pool.query<{ slug: string }>(`select slug from case_study where status = 'published' limit 1`)
    const minh = await newStudent('Minh')
    const slug = rows[0]!.slug
    await server.post(`/api/practice/${slug}/start`, {}, { cookie: minh })
    const session = (await server.get(`/api/practice/${slug}/session`, { cookie: minh })).body as {
      start: unknown[]
      goal: unknown[]
      progress: { boardVersion: number }
    }
    advance(60)
    const res = await server.post(
      `/api/practice/${slug}/session/board`,
      { boardVersion: session.progress.boardVersion, board: [...session.start, ...session.goal], seconds: 60, mistakes: 1 },
      { cookie: minh },
    )
    const body = res.body as { done: boolean; stars?: StarResult }
    expect(body.done).toBe(true)
    expect(body.stars?.awards).toMatchObject([{ kind: 'first', stars: 150, contentKind: 'case' }])
  })
})
