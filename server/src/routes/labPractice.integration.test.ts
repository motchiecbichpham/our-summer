import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { BENCHES, LABS, SET_UP, VOLCANO_RULES } from '../lab/fixtures.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type ExperimentDetail } from '../types/experiment.js'
import { type LabFact, type LabProgress, type LabSession } from '../types/labPractice.js'
import { type PracticeList } from '../types/practice.js'
import { type ApiErrorBody } from '../types/errors.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'mini-volcano'
const bench = (name: string) => BENCHES.find((b) => b.name === name)!.bench

describe.skipIf(!testUrl)('the lab against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-11-23T10:00:00Z')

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
  const base = (slug = SLUG) => `/api/lab-practice/${slug}`
  const session = async (cookie: string | undefined, qs = '', slug = SLUG) => {
    const res = await server.get(`${base(slug)}/session${qs}`, { cookie })
    return { status: res.status, body: res.body as LabSession, headers: res.headers }
  }
  const tick = (cookie: string, seconds: unknown) => server.post(`${base()}/session/tick`, { seconds }, { cookie })
  const save = async (cookie: string, body: { benchVersion: number; bench: unknown; seconds?: number }) => {
    const res = await server.post(`${base()}/session/bench`, { seconds: 0, ...body }, { cookie })
    return { status: res.status, body: res.body as { progress: LabProgress; done: boolean } }
  }
  const advance = (seconds: number) => {
    now = new Date(now.getTime() + seconds * 1000)
  }
  const ready = async (nickname = 'Minh') => {
    const cookie = await newStudent(nickname)
    await server.post(`${base()}/start`, {}, { cookie })
    return cookie
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-11-23T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: returns the experiment, steps, safety, items, goal and reactions, and checks access', async () => {
    const minh = await newStudent('Minh')
    expect((await session(undefined)).status).toBe(401)
    const notStarted = await session(minh)
    expect(notStarted.status).toBe(409)
    expect((notStarted.body as unknown as ApiErrorBody).error.code).toBe('not_started')
    expect((await session(minh, '', 'no-such-experiment')).status).toBe(404)
    expect((await session(minh, '', 'Bad_Slug')).status).toBe(404)

    await server.post(`${base()}/start`, {}, { cookie: minh })
    expect((await session(minh, '?lang=de')).status).toBe(400)
    const res = await session(minh)
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')
    const lab = res.body
    expect(lab.experiment).toMatchObject({ slug: SLUG, name: 'Mini volcano', estimatedMinutes: 15, needsAdult: false })
    expect(lab.experiment.coverImage.url).toMatch(/^\/api\/experiments\/mini-volcano\/images\/cover/)
    expect(lab.coachEnabled).toBe(true)
    expect(lab.steps).toHaveLength(3)
    expect(lab.safety).toHaveLength(4)
    expect(lab.items.map((i) => i.slug)).toEqual(VOLCANO_RULES.items.map((i) => i.slug))
    expect(lab.items[0]).toEqual({
      slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient', roles: ['substance'], form: 'powder',
      unit: 'tbsp', measure: 'tablespoon', capacity: null, colourToken: null, hubDevice: 'baking-soda',
      description: expect.any(String), quantity: 1, startsOn: 'shelf',
    })
    for (const item of lab.items) expect(item).not.toHaveProperty('needed')
    // The seeds and the shared test fixtures describe the same labs.
    for (const { slug, rules } of LABS) {
      if (slug !== SLUG) await server.post(`${base(slug)}/start`, {}, { cookie: minh })
      const seeded = slug === SLUG ? lab : (await session(minh, '', slug)).body
      expect(seeded.goal, slug).toEqual(rules.goal)
      expect(seeded.reactions, slug).toEqual(rules.reactions)
      expect(seeded.start, slug).toEqual(rules.start)
      expect(
        seeded.items.map(({ slug, roles, capacity, colourToken, quantity }) => ({ slug, roles, capacity, colourToken, quantity })),
        slug,
      ).toEqual(rules.items)
    }
    expect(lab.progress).toEqual({
      status: 'in_progress', attempt: 1, bench: null, benchVersion: 0, activeSeconds: 0,
      mistakes: 0, bestSeconds: null, attemptFinishedAt: null,
    })

    for (const lang of ['fr', 'vi']) {
      const translated = (await session(minh, `?lang=${lang}`)).body
      expect(translated.experiment.name).not.toBe(lab.experiment.name)
      expect(translated.items[0]?.description).not.toBe(lab.items[0]?.description)
      expect(translated.steps[0]?.text).not.toBe(lab.steps[0]?.text)
    }

    // English fallback, field by field.
    await pool.query(`update material set lab = lab #- '{translations,fr,description}' where slug = 'vinegar'`)
    try {
      const fr = (await session(minh, '?lang=fr')).body
      expect(fr.items.find((i) => i.slug === 'vinegar')?.description).toBe(lab.items.find((i) => i.slug === 'vinegar')?.description)
    } finally {
      await runSqlFiles(pool, await listSqlFiles('seed'))
    }

    const practice = await pool.query<{ practice: unknown }>('select practice from experiment where slug = $1', [SLUG])
    await pool.query(`update experiment set practice = '{"items":[],"start":[],"goal":[],"reactions":[]}' where slug = $1`, [SLUG])
    try {
      expect((await session(minh)).body.goal).toEqual([])
    } finally {
      await pool.query('update experiment set practice = $2 where slug = $1', [SLUG, practice.rows[0]?.practice])
    }

    await pool.query(`update experiment set status = 'draft' where slug = $1`, [SLUG])
    try {
      expect((await session(minh)).status).toBe(404)
    } finally {
      await pool.query(`update experiment set status = 'published' where slug = $1`, [SLUG])
    }
  })

  it('AC1: uses at most 5 queries', async () => {
    const cookie = await ready()
    const spy = vi.spyOn(pool, 'query')
    await session(cookie)
    const own = spy.mock.calls.filter(([sql]) => !String(sql).includes('user_session'))
    expect(own.length).toBeLessThanOrEqual(5)
  })

  it('AC2: start creates the row once, then only moves last_opened_at; a finished experiment stays finished', async () => {
    const cookie = await newStudent('Minh')
    const first = (await server.post(`${base()}/start`, {}, { cookie })).body as { status: string; startedAt: string }
    expect(first.status).toBe('in_progress')
    const again = (await server.post(`${base()}/start`, {}, { cookie })).body as { startedAt: string }
    expect(again.startedAt).toBe(first.startedAt)
    expect((await pool.query('select count(*)::int as n from experiment_progress')).rows[0]).toEqual({ n: 1 })

    await server.post(`${base()}/finish`, {}, { cookie })
    expect(((await server.post(`${base()}/start`, {}, { cookie })).body as { status: string }).status).toBe('finished')
    expect((await server.post(`${base('no-such-experiment')}/start`, {}, { cookie })).status).toBe(404)
    expect((await server.post(`${base()}/start`, 'x', { cookie, contentType: 'text/plain' })).status).toBe(415)
  })

  it('AC3: tick adds time, never more than the wall clock plus 2 s, and nothing once finished', async () => {
    const cookie = await ready()
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 15, benchVersion: 0 })
    advance(1)
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 18 })
    expect((await tick(cookie, -1)).status).toBe(422)
    expect((await tick(await newStudent('Lan'), 15)).status).toBe(409)

    advance(60)
    await save(cookie, { benchVersion: 0, bench: bench('the volcano'), seconds: 10 })
    advance(60)
    expect((await tick(cookie, 15)).body).toMatchObject({ activeSeconds: 28 })
  })

  it('AC4: saves the bench, moves the version on, and refuses stale versions and bad benches', async () => {
    const cookie = await ready()
    const first = await save(cookie, { benchVersion: 0, bench: SET_UP, seconds: 6 })
    expect(first.status).toBe(200)
    expect(first.body).toMatchObject({ done: false, progress: { benchVersion: 1, bench: SET_UP, activeSeconds: 6, mistakes: 0 } })

    const stale = await save(cookie, { benchVersion: 0, bench: [] })
    expect(stale.status).toBe(409)
    expect((stale.body as unknown as ApiErrorBody).error.code).toBe('stale_progress')
    expect(stale.body.progress.benchVersion).toBe(1)

    const bad = async (facts: unknown) => (await save(cookie, { benchVersion: 1, bench: facts })).status
    const bottle = { item: 'bottle-or-cup', instance: 1 }
    expect(await bad([{ action: 'place', subject: { item: 'cup', instance: 1 }, target: { spot: 'table-left' } }])).toBe(422)
    expect(await bad([{ action: 'pour', subject: { item: 'vinegar' }, target: bottle, units: 1, seq: 1 }])).toBe(422)
    expect(await bad([{ action: 'add', subject: { item: 'vinegar' }, target: bottle, units: 21, seq: 1 }])).toBe(422)
    expect(await bad([{ action: 'add', subject: { item: 'vinegar' }, target: bottle, units: 0, seq: 1 }])).toBe(422)
    expect(await bad([{ action: 'place', subject: bottle, target: { spot: 'on-the-floor' } }])).toBe(422)
    expect(await bad(Array.from({ length: 101 }, () => SET_UP[0]))).toBe(422)
    expect(await bad('not a list')).toBe(422)
  })

  it('AC5: mistakes go up once for each new error fact, and never otherwise', async () => {
    const cookie = await ready()
    const salt: LabFact = { action: 'add', subject: { item: 'salt' }, target: { item: 'bottle-or-cup', instance: 1 }, units: 1, seq: 1 }
    const one = await save(cookie, { benchVersion: 0, bench: [...SET_UP, salt] })
    expect(one.body.progress.mistakes).toBe(1)
    const twoSpoons = await save(cookie, { benchVersion: 1, bench: [...SET_UP, { ...salt, units: 2 }] })
    expect(twoSpoons.body.progress.mistakes).toBe(1)
    const rinsed = await save(cookie, { benchVersion: 2, bench: SET_UP })
    expect(rinsed.body.progress.mistakes).toBe(1)
    const again = await save(cookie, { benchVersion: 3, bench: [...SET_UP, salt] })
    expect(again.body.progress.mistakes).toBe(2)
    const order = await save(cookie, { benchVersion: 4, bench: bench('vinegar before the soap and colour') })
    expect(order.body.progress.mistakes).toBe(3)
  })

  it('AC6: the goal bench finishes the attempt; with salt, or too little baking soda, it does not', async () => {
    const cookie = await ready()
    const salty = await save(cookie, { benchVersion: 0, bench: bench('the volcano plus salt'), seconds: 5 })
    expect(salty.body.done).toBe(false)
    const little = await save(cookie, { benchVersion: 1, bench: bench('too little baking soda'), seconds: 5 })
    expect(little.body.done).toBe(false)
    expect(little.body.progress.mistakes).toBe(1 + 3)

    // 5 s, then 2 s (the wall-clock cap: no time passed), then 90 s.
    advance(100)
    const done = await save(cookie, { benchVersion: 2, bench: bench('the volcano'), seconds: 90 })
    expect(done.body.done).toBe(true)
    expect(done.body.progress).toMatchObject({ status: 'finished', activeSeconds: 97, bestSeconds: 97 })
    expect(done.body.progress.attemptFinishedAt).toEqual(expect.any(String))

    const after = await save(cookie, { benchVersion: 3, bench: [], seconds: 5 })
    expect(after.body).toMatchObject({ done: true, progress: { benchVersion: 3, activeSeconds: 97 } })
  })

  it('AC7: restart clears the attempt and keeps status, finished_at and the best time', async () => {
    const cookie = await ready()
    await save(cookie, { benchVersion: 0, bench: bench('the volcano'), seconds: 100 })
    const before = (await pool.query<{ finished_at: Date }>('select finished_at from experiment_progress')).rows[0]
    const fresh = ((await server.post(`${base()}/session/restart`, {}, { cookie })).body as { progress: LabProgress })
      .progress
    expect(fresh).toEqual({
      status: 'finished', attempt: 2, bench: null, benchVersion: 2, activeSeconds: 0,
      mistakes: 0, bestSeconds: 100, attemptFinishedAt: null,
    })
    const after = (await pool.query<{ finished_at: Date }>('select finished_at from experiment_progress')).rows[0]
    expect(after?.finished_at).toEqual(before?.finished_at)

    advance(200)
    await save(cookie, { benchVersion: 2, bench: bench('the volcano'), seconds: 120 })
    expect((await session(cookie)).body.progress.bestSeconds).toBe(100)
  })

  it('AC8: the Practice list has the experiments; the detail counts learners', async () => {
    const cookie = await ready()

    const list = (await server.get('/api/practice', { cookie })).body as PracticeList
    expect(list.items.map((i) => i.type)).toEqual(['experiment'])
    const [first] = list.items
    expect(first?.type === 'experiment' && first.experiment.slug).toBe(SLUG)
    expect(list.counts).toEqual({ all: 1, inProgress: 1, finished: 0 })

    const spy = vi.spyOn(pool, 'query')
    await server.get('/api/practice', { cookie })
    expect(spy.mock.calls.filter(([sql]) => !String(sql).includes('user_session')).length).toBeLessThanOrEqual(5)
    spy.mockRestore()

    const detail = (await server.get(`/api/experiments/${SLUG}`, { cookie })).body as ExperimentDetail
    expect(detail).toMatchObject({ learnerCount: 1, myStatus: 'in_progress' })
    await server.post(`${base()}/finish`, {}, { cookie })
    expect(((await server.get(`/api/experiments/${SLUG}`, { cookie })).body as ExperimentDetail).myStatus).toBe('finished')
    expect(((await server.get(`/api/experiments/${SLUG}`)).body as ExperimentDetail)).toMatchObject({ learnerCount: 1, myStatus: null })
  })

  it('AC9: the database refuses bad lab content', async () => {
    const refuse = async (sql: string) => {
      await expect(pool.query(sql)).rejects.toThrow(/check constraint/)
    }
    await refuse(`update material set lab = lab - 'unit' where slug = 'baking-soda'`)
    await refuse(`update material set lab = lab - 'capacity' where slug = 'bottle-or-cup'`)
    await refuse(`update material set lab = jsonb_set(lab, '{colour_token}', '"#ff0000"') where slug = 'food-colouring'`)
    await refuse(`update material set lab = jsonb_set(lab, '{roles}', '["wand"]') where slug = 'tray'`)
    await refuse(
      `update experiment set practice = jsonb_set(practice, '{goal,2,max_units}', '1') where slug = '${SLUG}'`,
    )
  })
})
