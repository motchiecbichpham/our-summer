import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { setCoachWriter, type CoachPrompt } from '../coach/llm.js'
import { resetRecent } from '../coach/recent.js'
import { pool } from '../db.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type CoachReply } from '../types/coach.js'
import { type PracticeSession } from '../types/simulation.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'hanoi-study-room'

describe.skipIf(!testUrl)('the coach against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let prompts: CoachPrompt[] = []
  let answer: () => unknown = () => ({ text: 'Look at the photo: where does the {device} go?', pose: 'think' })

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
  const ready = async (nickname = 'Minh') => {
    const cookie = await newStudent(nickname)
    await server.post(`/api/practice/${SLUG}/start`, {}, { cookie })
    return cookie
  }
  const body = (over: Record<string, unknown> = {}) => ({
    lang: 'en',
    attempt: 1,
    rule: 'asked',
    level: 1,
    goalIndex: 0,
    device: 'gas-sensor',
    tried: null,
    progress: { done: 0, total: 9, errors: 0 },
    recent: [],
    ...over,
  })
  const ask = async (cookie: string | undefined, over: Record<string, unknown> = {}, slug = SLUG) => {
    const res = await server.post(`/api/practice/${slug}/coach`, body(over), { cookie })
    return { status: res.status, body: res.body as CoachReply }
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    resetRecent()
    prompts = []
    answer = () => ({ text: 'Look at the photo: where does the {device} go?', pose: 'think' })
    setCoachWriter(async (prompt) => {
      prompts.push(prompt)
      return { draft: answer(), usage: null }
    })
    vi.stubEnv('COACH_LLM_PROVIDER', 'anthropic')
    vi.spyOn(console, 'info').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    await pool.query('truncate app_user restart identity cascade')
  })

  afterEach(() => {
    setCoachWriter(null)
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('AC1: returns the model message, or a template with no provider', async () => {
    const cookie = await ready()
    const res = await ask(cookie)
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ source: 'llm', text: 'Look at the photo: where does the {device} go?', pose: 'think' })

    vi.stubEnv('COACH_LLM_PROVIDER', 'none')
    for (const lang of ['en', 'fr', 'vi']) {
      expect((await ask(cookie, { lang })).body).toEqual({ source: 'template' })
    }
  })

  it('AC2: validates the body, the case and the attempt', async () => {
    const cookie = await ready()
    expect((await ask(cookie, { device: 'no-such-device' })).status).toBe(400)
    expect((await ask(cookie, { goalIndex: 50 })).status).toBe(400)
    expect((await ask(cookie, { rule: 'idle', level: 3 })).status).toBe(400)
    expect((await ask(cookie, { attempt: 2 })).status).toBe(409)
    expect((await ask(undefined)).status).toBe(401)
    expect((await ask(cookie, {}, 'no-such-case')).status).toBe(404)
    const other = await newStudent('Lan')
    expect((await ask(other)).status).toBe(409)
  })

  it('AC3: keeps target anchors out of the prompt below level 3, and replaces leaking output', async () => {
    const cookie = await ready()
    await ask(cookie, { goalIndex: 0, level: 2 })
    expect(prompts.at(-1)?.situation).not.toContain('slot-1')
    answer = () => ({ text: 'Put it in {to}.', pose: 'point' })
    expect((await ask(cookie, { level: 2 })).body).toEqual({ source: 'template' })
    expect((await ask(cookie, { level: 3 })).body).toMatchObject({ source: 'llm', text: 'Put it in {to}.' })
  })

  it('AC4: any failure gives the template, never a 5xx', async () => {
    const cookie = await ready()
    answer = () => null
    expect((await ask(cookie)).body).toEqual({ source: 'template' })
    answer = () => {
      throw new Error('timeout')
    }
    expect((await ask(cookie)).body).toEqual({ source: 'template' })
    answer = () => ({ text: 'x'.repeat(200), pose: 'nod' })
    expect((await ask(cookie)).body).toEqual({ source: 'template' })
  })

  it('AC5: the 7th request in a minute gets the template', async () => {
    const cookie = await ready()
    for (let i = 0; i < 6; i++) expect((await ask(cookie)).body).toMatchObject({ source: 'llm' })
    expect((await ask(cookie)).body).toEqual({ source: 'template' })
    expect(prompts).toHaveLength(6)
  })

  it('AC7: sends no personal data, and recalls only recent messages of the same student', async () => {
    const cookie = await ready('Minh')
    const first = (await ask(cookie)).body
    if (first.source !== 'llm') throw new Error('expected llm')
    await ask(cookie, { recent: [first.id] })
    const prompt = prompts.at(-1) as CoachPrompt
    const all = prompt.system + prompt.caseBlock + prompt.situation
    expect(all).not.toMatch(/minh@example\.com/i)
    expect(prompt.situation).toContain(first.text)

    const other = await ready('Lan')
    await ask(other, { recent: [first.id] })
    expect(prompts.at(-1)?.situation).not.toContain('Recent messages')
  })

  it('AC8: saves the coach setting and returns it in the session; off means templates', async () => {
    const cookie = await ready()
    const session = await server.get(`/api/practice/${SLUG}/session`, { cookie })
    expect((session.body as PracticeSession).coachEnabled).toBe(true)
    const res = await server.patch('/api/practice/settings', { coachEnabled: false }, { cookie })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ coachEnabled: false })
    const after = await server.get(`/api/practice/${SLUG}/session`, { cookie })
    expect((after.body as PracticeSession).coachEnabled).toBe(false)
    expect((await ask(cookie)).body).toEqual({ source: 'template' })
    expect((await server.patch('/api/practice/settings', { coachEnabled: 'x' }, { cookie })).status).toBe(400)
  })

  it('logs each call with its own token counts when two calls overlap', async () => {
    const cookies = [await ready('Minh'), await ready('Lan')]
    // The first call finishes last, so a shared "last usage" would log the second call's counts twice.
    const delays = [40, 5]
    let n = 0
    setCoachWriter(async () => {
      const i = n++
      await new Promise((resolve) => setTimeout(resolve, delays[i]))
      return { draft: answer(), usage: { input: 100 + i, output: 10 + i, cacheRead: 0 } }
    })
    const info = vi.mocked(console.info)
    info.mockClear()
    await Promise.all(cookies.map((cookie) => ask(cookie)))
    const logged = info.mock.calls.map((call) => JSON.parse(String(call[1])) as { input: number; output: number })
    expect(logged.map((l) => [l.input, l.output]).sort()).toEqual([
      [100, 10],
      [101, 11],
    ])
  })

  it('cheers never call the model', async () => {
    const cookie = await ready()
    expect((await ask(cookie, { rule: 'milestone', goalIndex: null, device: null })).body).toEqual({ source: 'template' })
    expect(prompts).toHaveLength(0)
  })
})
