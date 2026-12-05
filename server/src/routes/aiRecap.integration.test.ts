// Pin's recap against a test database (docs/specs/ai-lesson-recap.md, "Test plan": T-2 to T-6).
//
// No recap is seeded until its script and voice are reviewed, so this test seeds one itself, the way the authoring
// step does (recapSeedSql): the real drafted script for lesson 1 in EN and FR, timed at a steady pace. Only the audio
// bytes stand in for a voice recording; nothing here is written to the seeds.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { clock } from '../practice/tick.js'
import { loadScript } from '../recap/files.js'
import { narrationOf } from '../recap/script.js'
import { recapSeedSql } from '../recap/seedFile.js'
import { steadyAlignment } from '../recap/testAlignment.js'
import { timeNarration } from '../recap/timing.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type AiLessonDetail, type AiState } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'
import { type RecallResult } from '../types/learning.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'is-it-ai'
const DAY = 24 * 60 * 60
const AUDIO = Buffer.from('ID3 stand-in audio for the API test')
const RIGHT = { round: 1, answers: [{ questionId: 'what-makes-ai', optionId: 'learns' }, { questionId: 'music-app', optionId: 'listened' }] }

const SORTED: AiState = {
  mode: 'sort',
  placed: [
    ['calculator', 'rules'], ['alarm', 'rules'], ['traffic-lights', 'rules'], ['vending-machine', 'rules'],
    ['spam-filter', 'learned'], ['face-finder', 'learned'], ['video-picks', 'learned'], ['translator', 'learned'],
  ].map(([card, bin]) => ({ card: card as string, bin: bin as string })),
}

async function seedRecap(lang: ContentLang) {
  const parsed = await loadScript(SLUG)
  if (!parsed.ok) throw new Error(parsed.problems.join('\n'))
  const { lines } = parsed.value.langs[lang]
  const text = narrationOf(lines)
  const timing = timeNarration(lines, steadyAlignment(text, 60 / text.length))
  await pool.query(recapSeedSql(SLUG, lang, timing, AUDIO, { script: 'API test', voice: 'API test' }))
}

describe.skipIf(!testUrl)('Pin’s recap against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-12-02T10:00:00Z')

  const newStudent = async (nickname: string) => {
    const res = await server.post('/api/auth/sign-up', {
      nickname,
      email: `${nickname.toLowerCase()}@example.com`,
      password: 'password123',
      ageGroup: 'secondary',
    })
    const header = res.setCookies.find((c) => c.startsWith('os_session='))
    if (!header) throw new Error('No session cookie')
    return header.split(';')[0] as string
  }
  const lessonRes = (cookie?: string, lang = 'en') => server.get(`/api/ai-lessons/${SLUG}?lang=${lang}`, { cookie })
  const lesson = async (cookie?: string, lang = 'en') => (await lessonRes(cookie, lang)).body as AiLessonDetail
  const finish = async (cookie: string) => {
    await server.post(`/api/ai-practice/${SLUG}/start`, {}, { cookie })
    const res = await server.post(`/api/ai-practice/${SLUG}/session/state?lang=en`, { stateVersion: 0, state: SORTED, seconds: 30 }, { cookie })
    expect(res.status).toBe(200)
  }
  const recallCount = async () =>
    (await pool.query<{ n: number }>(`select count(*)::int as n from star_award where award like 'recall%'`)).rows[0]?.n

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    await seedRecap('en')
    await seedRecap('fr')
    await seedRecap('fr') // the seed file is safe to run twice
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-12-02T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('T-4 (AC-5): the recap comes only in a language that has its audio; English is never a fallback', async () => {
    const en = (await lesson(undefined, 'en')).recap
    expect(en).toMatchObject({ voice: 'ai', replay: null })
    expect(en?.stops).toHaveLength(2)
    expect(en?.audioUrl).toMatch(new RegExp(`^/api/ai-lessons/${SLUG}/recap/en/audio\\?v=[0-9a-f]{12}$`))
    expect(en?.captionsUrl).toMatch(new RegExp(`^/api/ai-lessons/${SLUG}/recap/en/captions\\?v=`))
    expect((await lesson(undefined, 'fr')).recap?.transcript).toMatch(/^Salut, c’est Pin/)
    expect((await lesson(undefined, 'vi')).recap).toBeNull()
    expect((await lesson(undefined, 'en')).recap === null).toBe(false)
    expect((await server.get('/api/ai-lessons/data-is-food?lang=en')).body).toMatchObject({ recap: null })
  })

  it('T-3 (AC-2): with a round due, nothing in the lesson page gives an answer away', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    now = new Date(now.getTime() + (DAY + 60) * 1000)
    const res = await lessonRes(minh)
    const body = res.body as AiLessonDetail
    expect(body.recall?.round).toBe(1)
    expect(body.recap?.replay).toBeNull()
    const text = JSON.stringify({ recall: body.recall, recap: body.recap })
    expect(text).not.toMatch(/"(correct|correctOptionId|why)"/)
  })

  it('T-2, T-5 (AC-1, AC-7): the recap’s answers go through recall: +10 once, round 2 in 3 days, then 409', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    now = new Date(now.getTime() + (DAY + 60) * 1000)
    const before = await recallCount()
    const res = await server.post(`/api/ai-lessons/${SLUG}/recall?lang=en`, RIGHT, { cookie: minh })
    expect(res.status).toBe(200)
    const body = res.body as RecallResult
    expect(body.results.every((r) => r.correct)).toBe(true)
    expect(body.stars?.awards.map((a) => a.stars)).toEqual([10])
    expect(new Date(body.nextDueAt ?? '').getTime() - now.getTime()).toBe(3 * DAY * 1000)
    expect((await server.post(`/api/ai-lessons/${SLUG}/recall?lang=en`, RIGHT, { cookie: minh })).status).toBe(409)
    expect(await recallCount()).toBe((before ?? 0) + 1)
  })

  it('AC-4: a finished lesson with no round due gets the replay questions with their answers', async () => {
    const minh = await newStudent('Minh')
    expect((await lesson(minh)).recap?.replay).toBeNull()
    await finish(minh)
    const replay = (await lesson(minh, 'fr')).recap?.replay
    expect(replay?.map((q) => [q.id, q.correctOptionId])).toEqual([['what-makes-ai', 'learns'], ['music-app', 'listened']])
    expect(replay?.[0]?.text).toBe('Qu’est-ce qui fait qu’un programme est une IA ?')
    expect(replay?.[0]?.why).not.toBe('')
  })

  it('T-6: serves the audio (with byte ranges) and the captions; 400 for an unknown language, 404 when there is none', async () => {
    const audio = await server.getBytes(`/api/ai-lessons/${SLUG}/recap/en/audio`)
    expect(audio.status).toBe(200)
    expect(audio.headers.get('content-type')).toBe('audio/mpeg')
    expect(audio.bytes.equals(AUDIO)).toBe(true)

    const range = await server.getBytes(`/api/ai-lessons/${SLUG}/recap/en/audio`, { headers: { range: 'bytes=0-2' } })
    expect(range.status).toBe(206)
    expect(range.bytes.toString()).toBe('ID3')
    expect(range.headers.get('content-range')).toBe(`bytes 0-2/${AUDIO.length}`)

    const captions = await server.getBytes(`/api/ai-lessons/${SLUG}/recap/fr/captions`)
    expect(captions.status).toBe(200)
    expect(captions.headers.get('content-type')).toMatch(/^text\/vtt/)
    expect(captions.bytes.toString()).toMatch(/^WEBVTT\n\n1\n00:00:00\.000 --> /)

    expect((await server.get(`/api/ai-lessons/${SLUG}/recap/de/audio`)).status).toBe(400)
    expect((await server.get(`/api/ai-lessons/${SLUG}/recap/de/captions`)).status).toBe(400)
    expect((await server.get(`/api/ai-lessons/${SLUG}/recap/vi/audio`)).status).toBe(404)
    expect((await server.get('/api/ai-lessons/no-such-lesson/recap/en/audio')).status).toBe(404)
    expect((await server.get('/api/ai-lessons/no-such-lesson/recap/en/captions')).status).toBe(404)
  })
})
