// AI Basics against a test database (docs/specs/ai-basics.md, "Test plan": T-6 to T-13).
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AI_ACTIVITIES } from '../ai/fixtures.js'
import { resetRateLimits } from '../auth/rateLimit.js'
import { type AiLessonObject, localizeActivity } from '../content/aiShapes.js'
import { validateAiLesson } from '../content/validateAi.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import {
  type AiLessonDetail,
  type AiLessonList,
  type AiPredictionResult,
  type AiProgress,
  type AiSession,
  type AiState,
} from '../types/aiBasics.js'
import { type ApiErrorBody } from '../types/errors.js'
import { type RecallResult, type WhatIfResult } from '../types/learning.js'
import { type PracticeList } from '../types/practice.js'
import { type StarResult, type StarSummary } from '../types/stars.js'

const testUrl = process.env.TEST_DATABASE_URL
const SORT = 'is-it-ai'
const HOUR = 60 * 60
const DAY = 24 * HOUR

const IS_IT_AI_RIGHT: AiState = {
  mode: 'sort',
  placed: [
    ['calculator', 'rules'], ['alarm', 'rules'], ['traffic-lights', 'rules'], ['vending-machine', 'rules'],
    ['spam-filter', 'learned'], ['face-finder', 'learned'], ['video-picks', 'learned'], ['translator', 'learned'],
  ].map(([card, bin]) => ({ card: card as string, bin: bin as string })),
}

type SaveBody = { progress: AiProgress; done: boolean; stars?: StarResult }

describe.skipIf(!testUrl)('AI Basics against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-12-02T10:00:00Z')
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
    return header.split(';')[0] as string
  }
  const list = async (cookie?: string, lang = 'en') => (await server.get(`/api/ai-lessons?lang=${lang}`, { cookie })).body as AiLessonList
  const lesson = async (slug: string, cookie?: string, lang = 'en') =>
    (await server.get(`/api/ai-lessons/${slug}?lang=${lang}`, { cookie })).body as AiLessonDetail
  const start = (slug: string, cookie: string) => server.post(`/api/ai-practice/${slug}/start`, {}, { cookie })
  const session = async (slug: string, cookie: string, lang = 'en') =>
    (await server.get(`/api/ai-practice/${slug}/session?lang=${lang}`, { cookie })).body as AiSession
  const save = (slug: string, cookie: string, body: unknown) => server.post(`/api/ai-practice/${slug}/session/state?lang=en`, body, { cookie })
  const stars = async (cookie: string) => ((await server.get('/api/stars?lang=en', { cookie })).body as StarSummary).total
  const finishSort = async (cookie: string) => {
    await start(SORT, cookie)
    const res = await save(SORT, cookie, { stateVersion: 0, state: IS_IT_AI_RIGHT, seconds: 30 })
    expect(res.status).toBe(200)
    return res.body as SaveBody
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

  it('T-6: seeds 9 lessons that pass the content rules, and their activities match the shared fixtures', async () => {
    const { rows } = await pool.query<AiLessonObject>(
      `select slug, number, title, summary, hook, big_idea, mode, minutes, activity, learning, translations
         from ai_lesson order by number`,
    )
    expect(rows.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(rows.flatMap(validateAiLesson)).toEqual([])
    expect(Object.fromEntries(rows.map((r) => [r.slug, r.activity && localizeActivity(r.activity, 'en')]))).toEqual(AI_ACTIVITIES)
    for (const r of rows) {
      expect(r.learning.what_ifs).toHaveLength(2)
      expect(r.learning.recall).toHaveLength(2)
    }
  })

  it('the seed is safe to run twice', async () => {
    await runSqlFiles(pool, await listSqlFiles('seed'))
    expect((await pool.query('select count(*)::int as n from ai_lesson')).rows[0]).toEqual({ n: 9 })
  })

  it('T-12 (AC-2): lists the 9 lessons in order, with the signed-in student’s status', async () => {
    const out = await list()
    expect(out.data.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(out.data.every((l) => l.status === null && !l.recallDue && l.hasActivity)).toBe(true)

    const minh = await newStudent('Minh')
    await finishSort(minh)
    await start('data-is-food', minh)
    const mine = await list(minh)
    expect(mine.data.slice(0, 4).map((l) => l.status)).toEqual(['finished', 'not_started', 'not_started', 'in_progress'])
  })

  it('T-12 (AC-11): the Practice list shows started AI lessons', async () => {
    const minh = await newStudent('Minh')
    await start('data-is-food', minh)
    // `start` stamps the database's own clock; the save stamps the mocked one, so keep it ahead of real time.
    now = new Date(Date.now() + 60_000)
    await finishSort(minh)
    const practice = (await server.get('/api/practice?lang=en', { cookie: minh })).body as PracticeList
    expect(practice.items.map((i) => [i.type, i.status])).toEqual([
      ['ai_lesson', 'finished'],
      ['ai_lesson', 'in_progress'],
    ])
    const first = practice.items[0]
    expect(first?.type === 'ai_lesson' && first.aiLesson.slug).toBe(SORT)
    expect(practice.counts).toEqual({ all: 2, inProgress: 1, finished: 1 })
  })

  it('a lesson page: hook, big idea, the next lesson, and no right answer before a guess', async () => {
    const page = await lesson('data-is-food')
    expect(page).toMatchObject({ number: 4, total: 9, mode: 'train', status: null, next: { slug: 'when-ai-gets-it-wrong' } })
    expect(page.prediction?.correctOptionId).toBeNull()
    expect(JSON.stringify(page.prediction)).not.toMatch(/"correct"/)
    expect((await lesson('ai-and-me')).next).toBeNull()
    expect((await server.get('/api/ai-lessons/no-such-lesson?lang=en')).status).toBe(404)
    expect((await server.get('/api/ai-lessons?lang=de')).status).toBe(400)
  })

  it('T-13 (AC-12, E-5): falls back to English field by field', async () => {
    await pool.query(
      `update ai_lesson set translations = translations #- '{vi,hook}' where slug = 'data-is-food'`,
    )
    try {
      const page = await lesson('data-is-food', undefined, 'vi')
      expect(page.title).toBe('Dữ liệu là thức ăn của AI')
      expect(page.hook).toBe('Our fruit sorter calls every apple a tomato! What is it missing?')
    } finally {
      await runSqlFiles(pool, (await listSqlFiles('seed')).filter((f) => f.endsWith('042_ai-basics.sql')))
    }
  })

  it('T-11 (AC-3): the activity and the learning posts need sign-in', async () => {
    expect((await server.post(`/api/ai-practice/${SORT}/start`, {})).status).toBe(401)
    expect((await server.get(`/api/ai-practice/${SORT}/session?lang=en`)).status).toBe(401)
    expect((await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'video-app' })).status).toBe(401)
  })

  it('serves the session in the request’s language, and 409 before the lesson is started', async () => {
    const minh = await newStudent('Minh')
    expect((await server.get(`/api/ai-practice/${SORT}/session?lang=en`, { cookie: minh })).status).toBe(409)
    await start(SORT, minh)
    const fr = await session(SORT, minh, 'fr')
    expect(fr.activity.mode).toBe('sort')
    expect(fr.activity.mode === 'sort' && fr.activity.bins[0]?.label).toBe('Suit des règles fixes')
    expect(fr.progress).toMatchObject({ attempt: 1, state: null, stateVersion: 0, mistakes: 0 })
    expect(fr.learning.whatIfs.map((w) => [w.id, w.done])).toEqual([['no-junk', false], ['new-alarm-rule', false]])
    expect(JSON.stringify(fr.learning)).not.toMatch(/"correct"|"why"/)
  })

  it('T-7 (AC-8, AC-6): a wrong bin is one mistake, the finish gives stars once, a repeated save none', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const wrong = await save(SORT, minh, {
      stateVersion: 0,
      state: { mode: 'sort', placed: [{ card: 'calculator', bin: 'learned' }] },
      seconds: 5,
    })
    expect((wrong.body as SaveBody).progress.mistakes).toBe(1)
    expect((wrong.body as SaveBody).done).toBe(false)

    const done = await save(SORT, minh, { stateVersion: 1, state: IS_IT_AI_RIGHT, seconds: 5 })
    const body = done.body as SaveBody
    expect(body.done).toBe(true)
    expect(body.progress.mistakes).toBe(1)
    expect(body.stars?.awards.map((a) => [a.kind, a.stars, a.contentKind, a.contentTitle])).toEqual([
      ['first', 100, 'ai_lesson', 'Is it AI or not?'],
    ])
    expect(await stars(minh)).toBe(100)

    const again = await save(SORT, minh, { stateVersion: 2, state: IS_IT_AI_RIGHT, seconds: 5 })
    expect((again.body as SaveBody).stars).toBeUndefined()
    expect(await stars(minh)).toBe(100)
  })

  it('a clean finish also earns the clean stars; a stale version is a 409 with the server’s progress', async () => {
    const minh = await newStudent('Minh')
    const body = await finishSort(minh)
    expect(body.stars?.awards.map((a) => a.kind)).toEqual(['first', 'clean'])
    const stale = await save(SORT, minh, { stateVersion: 0, state: IS_IT_AI_RIGHT, seconds: 1 })
    expect(stale.status).toBe(200)
    const restart = await server.post(`/api/ai-practice/${SORT}/session/restart`, {}, { cookie: minh })
    const fresh = (restart.body as { progress: AiProgress }).progress
    expect(fresh).toMatchObject({ attempt: 2, state: null, mistakes: 0, attemptFinishedAt: null })
    const conflict = await save(SORT, minh, { stateVersion: 0, state: IS_IT_AI_RIGHT, seconds: 1 })
    expect(conflict.status).toBe(409)
    expect((conflict.body as { progress: AiProgress }).progress.stateVersion).toBe(fresh.stateVersion)
  })

  it('T-8 (E-2): a state naming an unknown bin is a 422, and nothing is saved', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const res = await save(SORT, minh, { stateVersion: 0, state: { mode: 'sort', placed: [{ card: 'calculator', bin: 'maybe' }] }, seconds: 1 })
    expect(res.status).toBe(422)
    expect((res.body as ApiErrorBody).error.details).toEqual([expect.objectContaining({ field: 'state' })])
    expect((await session(SORT, minh)).progress.stateVersion).toBe(0)
    const shape = await save(SORT, minh, { stateVersion: 0, state: { mode: 'sort' }, seconds: 1 })
    expect(shape.status).toBe(422)
    const mode = await save(SORT, minh, { stateVersion: 0, state: { mode: 'pixels', grid: '', checks: [] }, seconds: 1 })
    expect(mode.status).toBe(422)
  })

  it('AC-5: lesson 4 with its 3 seeded examples scores low and is not done; more examples finish it', async () => {
    const minh = await newStudent('Minh')
    await start('data-is-food', minh)
    const starting = ['tomato-round', 'tomato-cherry', 'orange-big']
    const low = await save('data-is-food', minh, { stateVersion: 0, state: { mode: 'train', training: starting, tests: [starting] }, seconds: 10 })
    expect((low.body as SaveBody).done).toBe(false)
    const more = [...starting, 'apple-red', 'apple-green']
    const high = await save('data-is-food', minh, { stateVersion: 1, state: { mode: 'train', training: more, tests: [starting, more] }, seconds: 10 })
    expect((high.body as SaveBody).done).toBe(true)
    expect((high.body as SaveBody).progress.mistakes).toBe(0)
  })

  it('AC-7: a failed robot run is one mistake', async () => {
    const minh = await newStudent('Minh')
    await start('exact-instructions', minh)
    const noKnife = ['open-bag', 'take-bread', 'open-jar', 'spread-jam']
    const res = await save('exact-instructions', minh, { stateVersion: 0, state: { mode: 'sequence', program: noKnife, runs: [noKnife] }, seconds: 3 })
    expect((res.body as SaveBody).progress.mistakes).toBe(1)
  })

  it('the guess: saves the latest pick and returns the answer and why; 422 for an unknown option', async () => {
    const minh = await newStudent('Minh')
    const res = await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'both' }, { cookie: minh })
    const body = res.body as AiPredictionResult
    expect(body.myGuess).toEqual({ optionId: 'both', correct: false })
    expect(body.correctOptionId).toBe('video-app')
    expect(body.why).toMatch(/video app learned/)
    expect((await lesson(SORT, minh)).prediction?.myGuess).toEqual({ optionId: 'both', correct: false })
    await start(SORT, minh)
    expect((await session(SORT, minh)).learning.prediction?.myGuess).toEqual({ optionId: 'both', correct: false })
    const bad = await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'nope' }, { cookie: minh })
    expect(bad.status).toBe(422)
  })

  it('T-9 (AC-9): a What if on a finished lesson gives the result and leaves the attempt as it was; 409 before', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const early = await server.post(`/api/ai-practice/${SORT}/what-ifs/no-junk?lang=en`, { guessOptionId: 'no-examples' }, { cookie: minh })
    expect(early.status).toBe(409)
    const finished = (await finishSort(minh)).progress
    const totalBefore = await stars(minh)

    const res = await server.post(`/api/ai-practice/${SORT}/what-ifs/no-junk?lang=en`, { guessOptionId: 'yes-knows' }, { cookie: minh })
    expect(res.status).toBe(200)
    const result = res.body as WhatIfResult
    expect(result).toMatchObject({ correct: false, correctOptionId: 'no-examples' })
    expect(result.why).toMatch(/only knows what its examples/)

    const after = await session(SORT, minh)
    expect(after.progress).toEqual(finished)
    expect(after.learning.whatIfs.find((w) => w.id === 'no-junk')).toMatchObject({ done: true, myGuess: 'yes-knows' })
    expect(await stars(minh)).toBe(totalBefore)
    expect((await server.post(`/api/ai-practice/${SORT}/what-ifs/nope?lang=en`, { guessOptionId: 'x' }, { cookie: minh })).status).toBe(404)
    expect((await server.post(`/api/ai-practice/${SORT}/what-ifs/no-junk?lang=en`, { guessOptionId: 'x' }, { cookie: minh })).status).toBe(422)
  })

  it('T-10 (AC-10, E-3): recall round 1 a day after the finish: +10, round 2 due in 3 days; posting it again is a 409', async () => {
    const minh = await newStudent('Minh')
    await finishSort(minh)
    const answers = { round: 1, answers: [{ questionId: 'what-makes-ai', optionId: 'learns' }, { questionId: 'music-app', optionId: 'listened' }] }
    expect((await lesson(SORT, minh)).recall).toBeNull()
    expect((await server.post(`/api/ai-lessons/${SORT}/recall?lang=en`, answers, { cookie: minh })).status).toBe(409)

    advance(DAY + HOUR)
    expect((await lesson(SORT, minh)).recall?.round).toBe(1)
    expect((await list(minh)).data[0]?.recallDue).toBe(true)
    const before = await stars(minh)
    const res = await server.post(`/api/ai-lessons/${SORT}/recall?lang=en`, answers, { cookie: minh })
    expect(res.status).toBe(200)
    const body = res.body as RecallResult
    expect(body.results.every((r) => r.correct)).toBe(true)
    expect(body.stars?.awards.map((a) => [a.kind, a.stars])).toEqual([['recall', 10]])
    expect(new Date(body.nextDueAt ?? '').getTime() - now.getTime()).toBe(3 * DAY * 1000)
    expect(await stars(minh)).toBe(before + 10)

    const twice = await server.post(`/api/ai-lessons/${SORT}/recall?lang=en`, answers, { cookie: minh })
    expect(twice.status).toBe(409)
    expect(await stars(minh)).toBe(before + 10)
    expect((await list(minh)).data[0]?.recallDue).toBe(false)
  })

  it('caps active time at the wall clock, as the lab does', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    await server.post(`/api/ai-practice/${SORT}/session/tick`, { seconds: 5 }, { cookie: minh })
    advance(3)
    const tick = await server.post(`/api/ai-practice/${SORT}/session/tick`, { seconds: 600 }, { cookie: minh })
    expect((tick.body as { activeSeconds: number }).activeSeconds).toBe(5 + 3 + 2)
  })
})
