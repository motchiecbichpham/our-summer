// Pin's recap against a test database (docs/specs/ai-lesson-recap.md, "Test plan"). No recap is seeded until its
// scripts and narration have been reviewed (BR-2, "Open questions"), so these check the seeds as they are: every
// seeded recap passes the content rules, a language without one gets `recap: null` (FR-2), and the media routes
// answer 404 for it.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AI_REPLAY } from '../ai/recallFixtures.js'
import { resetRateLimits } from '../auth/rateLimit.js'
import { type AiLearningObject } from '../content/aiShapes.js'
import { validateRecap } from '../content/validateRecap.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { replayQuestions } from '../learning/views.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type AiLessonDetail, type AiState } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'

const testUrl = process.env.TEST_DATABASE_URL
const SORT = 'is-it-ai'
const LANGS: ContentLang[] = ['en', 'fr', 'vi']
const DAY = 24 * 60 * 60

const IS_IT_AI_RIGHT: AiState = {
  mode: 'sort',
  placed: [
    ['calculator', 'rules'], ['alarm', 'rules'], ['traffic-lights', 'rules'], ['vending-machine', 'rules'],
    ['spam-filter', 'learned'], ['face-finder', 'learned'], ['video-picks', 'learned'], ['translator', 'learned'],
  ].map(([card, bin]) => ({ card: card as string, bin: bin as string })),
}

describe.skipIf(!testUrl)('Pin’s recap against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-12-02T10:00:00Z')

  const lesson = async (slug: string, cookie?: string, lang = 'en') =>
    (await server.get(`/api/ai-lessons/${slug}?lang=${lang}`, { cookie })).body as AiLessonDetail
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

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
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

  it('T-1 (AC-10): every seeded recap passes the recap rules', async () => {
    const { rows } = await pool.query<{
      slug: string
      lang: ContentLang
      duration_seconds: number
      stops: unknown
      cues: unknown
      captions: unknown
      audio_bytes: number
      audio_type: string
    }>(
      `select al.slug, r.lang, r.duration_seconds::float8 as duration_seconds, r.stops, r.cues, r.captions,
              octet_length(r.audio) as audio_bytes, r.audio_type
         from ai_lesson_recap r join ai_lesson al on al.id = r.lesson_id order by al.number, r.lang`,
    )
    expect(rows.flatMap(validateRecap)).toEqual([])
  })

  it('the replay fixture matches the seeded recall questions', async () => {
    const { rows } = await pool.query<{ slug: string; learning: AiLearningObject }>(`select slug, learning from ai_lesson order by number`)
    expect(Object.fromEntries(rows.map((r) => [r.slug, replayQuestions(r.learning, 'en')]))).toEqual(AI_REPLAY)
  })

  it('T-3, T-4 (AC-2, AC-5): a language with no narration gets no recap, and a due round shows no answer', async () => {
    const { rows } = await pool.query<{ slug: string; lang: ContentLang | null }>(
      `select al.slug, r.lang from ai_lesson al left join ai_lesson_recap r on r.lesson_id = al.id order by al.number`,
    )
    const withRecap = new Set(rows.filter((r) => r.lang).map((r) => `${r.slug}:${r.lang}`))
    for (const slug of new Set(rows.map((r) => r.slug))) {
      for (const lang of LANGS) {
        const page = await lesson(slug, undefined, lang)
        expect(page.recap === null).toBe(!withRecap.has(`${slug}:${lang}`))
        expect(page.replay).toBeNull()
      }
    }

    const minh = await newStudent('Minh')
    await server.post(`/api/ai-practice/${SORT}/start`, {}, { cookie: minh })
    await server.post(`/api/ai-practice/${SORT}/session/state?lang=en`, { stateVersion: 0, state: IS_IT_AI_RIGHT, seconds: 30 }, { cookie: minh })
    now = new Date(now.getTime() + (DAY + 60) * 1000)
    const due = await lesson(SORT, minh)
    expect(due.recall?.round).toBe(1)
    expect(due.replay).toBeNull()
    expect(JSON.stringify({ recap: due.recap, recall: due.recall })).not.toMatch(/"correct"|"correctOptionId"|"why"/)
  })

  it('T-6: the media routes: 400 for an unknown language, 404 for an unknown lesson or a missing recap', async () => {
    const { rows } = await pool.query<{ slug: string; lang: ContentLang; audio_type: string }>(
      `select al.slug, r.lang, r.audio_type from ai_lesson_recap r join ai_lesson al on al.id = r.lesson_id`,
    )
    for (const r of rows) {
      const audio = await server.getBytes(`/api/ai-lessons/${r.slug}/recap/${r.lang}/audio`)
      expect(audio.status).toBe(200)
      expect(audio.headers.get('content-type')).toBe(r.audio_type)
      expect(audio.bytes.length).toBeGreaterThan(0)
      const captions = await server.getBytes(`/api/ai-lessons/${r.slug}/recap/${r.lang}/captions`)
      expect(captions.status).toBe(200)
      expect(captions.headers.get('content-type')).toMatch(/^text\/vtt/)
      expect(captions.bytes.toString('utf8')).toMatch(/^WEBVTT\n/)
    }
    const has = new Set(rows.map((r) => `${r.slug}:${r.lang}`))
    for (const lang of LANGS.filter((l) => !has.has(`${SORT}:${l}`))) {
      expect((await server.get(`/api/ai-lessons/${SORT}/recap/${lang}/audio`)).status).toBe(404)
      expect((await server.get(`/api/ai-lessons/${SORT}/recap/${lang}/captions`)).status).toBe(404)
    }
    expect((await server.get(`/api/ai-lessons/${SORT}/recap/de/audio`)).status).toBe(400)
    expect((await server.get(`/api/ai-lessons/${SORT}/recap/de/captions`)).status).toBe(400)
    expect((await server.get('/api/ai-lessons/no-such-lesson/recap/en/audio')).status).toBe(404)
    expect((await server.get('/api/ai-lessons/no-such-lesson/recap/en/captions')).status).toBe(404)
  })
})
