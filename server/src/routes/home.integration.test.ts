import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type HomeResponse } from '../types/home.js'

// docs/specs/home-onboarding.md, "Picking the suggestion", on the real seeds: no case studies, and four primary
// experiments (rainbow milk 1/10 min, mini volcano 1/15, red cabbage 1/20, elephant toothpaste 2/20).
const testUrl = process.env.TEST_DATABASE_URL
const EXPERIMENTS = ['rainbow-milk', 'mini-volcano', 'red-cabbage-indicator', 'elephant-toothpaste']

describe.skipIf(!testUrl)('GET /api/home against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>

  const student = async (ageGroup: AgeGroup, nickname = 'Minh') => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
      ageGroup,
    })
    expect(res.status).toBe(201)
    const header = res.setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0]
  }
  const home = async (cookie: string, qs = '') => {
    const res = await server.get(`/api/home${qs}`, { cookie })
    expect(res.status).toBe(200)
    return res.body as HomeResponse
  }
  const lab = (cookie: string, slug: string, action: 'start' | 'finish') =>
    server.post(`/api/lab-practice/${slug}/${action}`, {}, { cookie })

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

  it('needs a session, a valid lang, and is not cached', async () => {
    expect((await server.get('/api/home')).status).toBe(401)
    const cookie = await student('primary')
    expect((await server.get('/api/home?lang=de', { cookie })).status).toBe(400)
    expect((await server.get('/api/home', { cookie })).headers.get('cache-control')).toBe('no-store')
  })

  it('a primary student gets rainbow milk, matching their range', async () => {
    const body = await home(await student('primary'))
    expect(body).toEqual({
      ageGroup: 'primary',
      suggestion: {
        kind: 'experiment',
        slug: 'rainbow-milk',
        title: expect.any(String),
        coverImageUrl: expect.stringMatching(/^\/api\/experiments\/rainbow-milk\/images\/cover\?v=[0-9a-f]{12}$/),
        difficulty: 1,
        estimatedMinutes: 10,
        needsAdult: false,
        ageGroup: 'primary',
        matchesAgeGroup: true,
        status: 'not_started',
      },
    })
  })

  it('secondary and high school students get rainbow milk, not matching', async () => {
    for (const [ageGroup, nickname] of [['secondary', 'An'], ['high_school', 'Lan']] as const) {
      const body = await home(await student(ageGroup, nickname))
      expect(body.ageGroup).toBe(ageGroup)
      expect(body.suggestion).toMatchObject({ slug: 'rainbow-milk', ageGroup: 'primary', matchesAgeGroup: false })
    }
  })

  it('the title follows lang', async () => {
    const cookie = await student('primary')
    const { rows } = await pool.query<{ en: string; vi: string }>(
      `select name as en, coalesce(translations #>> '{vi,name}', name) as vi from experiment where slug = 'rainbow-milk'`,
    )
    expect((await home(cookie)).suggestion?.title).toBe(rows[0].en)
    expect((await home(cookie, '?lang=vi')).suggestion?.title).toBe(rows[0].vi)
  })

  it('a started item shows in_progress; a finished one gives way to the next easiest', async () => {
    const cookie = await student('primary')
    await lab(cookie, 'rainbow-milk', 'start')
    expect((await home(cookie)).suggestion).toMatchObject({ slug: 'rainbow-milk', status: 'in_progress' })

    await lab(cookie, 'rainbow-milk', 'finish')
    expect((await home(cookie)).suggestion).toMatchObject({
      slug: 'mini-volcano',
      difficulty: 1,
      estimatedMinutes: 15,
      status: 'not_started',
    })
  })

  it('a student who finished all four gets rainbow milk again, finished', async () => {
    const cookie = await student('primary')
    for (const slug of EXPERIMENTS) expect((await lab(cookie, slug, 'finish')).status).toBe(200)
    expect((await home(cookie)).suggestion).toMatchObject({ slug: 'rainbow-milk', status: 'finished' })
  })

  it('an account with no age range gets no suggestion', async () => {
    const cookie = await student('primary')
    await pool.query('update app_user set age_group = null')
    expect(await home(cookie)).toEqual({ ageGroup: null, suggestion: null })
  })
})
