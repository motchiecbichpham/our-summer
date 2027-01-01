// AI Basics against a test database (docs/specs/ai-basics.md, "Test plan": T-6 to T-13).
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AI_ACTIVITIES, SORT_RIGHT } from '../ai/fixtures.js'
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
  type AiPracticeResult,
  type AiPracticeSet,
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
const SORT = 'what-can-ai-do'
const TRAIN = 'feed-the-machine'
const STORY = 'the-perfect-essay'
const PRIMARY = 'tool-or-friend'
const HOUR = 60 * 60
const DAY = 24 * HOUR

const SORTED: AiState = { mode: 'sort', placed: SORT_RIGHT.map(([card, bin]) => ({ card, bin })) }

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
  const summary = async (slug: string, cookie: string) => (await list(cookie)).data.find((l) => l.slug === slug)
  const lesson = async (slug: string, cookie?: string, lang = 'en') =>
    (await server.get(`/api/ai-lessons/${slug}?lang=${lang}`, { cookie })).body as AiLessonDetail
  const start = (slug: string, cookie: string) => server.post(`/api/ai-practice/${slug}/start`, {}, { cookie })
  const session = async (slug: string, cookie: string, lang = 'en') =>
    (await server.get(`/api/ai-practice/${slug}/session?lang=${lang}`, { cookie })).body as AiSession
  const save = (slug: string, cookie: string, body: unknown) => server.post(`/api/ai-practice/${slug}/session/state?lang=en`, body, { cookie })
  const stars = async (cookie: string) => ((await server.get('/api/stars?lang=en', { cookie })).body as StarSummary).total
  const finishSort = async (cookie: string) => {
    await start(SORT, cookie)
    const res = await save(SORT, cookie, { stateVersion: 0, state: SORTED, seconds: 30 })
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

  it('T-6: seeds 27 lessons, 9 per level, that pass the content rules; the shared fixtures match', async () => {
    const { rows } = await pool.query<AiLessonObject>(
      `select slug, level, unit, number, title, summary, goal, task, hook, big_idea, worked_example, mission, mode, minutes,
              activity, learning, practice, translations
         from ai_lesson order by level, number`,
    )
    expect(rows.flatMap(validateAiLesson)).toEqual([])
    for (const level of ['primary', 'secondary', 'high_school']) {
      const own = rows.filter((r) => r.level === level)
      expect(own.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
      expect(own.map((r) => r.unit)).toEqual([1, 1, 2, 3, 4, 5, 6, 7, 8])
    }
    const activities = new Map(rows.map((r) => [r.slug, r.activity && localizeActivity(r.activity, 'en')]))
    for (const [slug, activity] of Object.entries(AI_ACTIVITIES)) expect(activities.get(slug), slug).toEqual(activity)
  })

  it('the content rules catch a broken lesson', async () => {
    const { rows } = await pool.query<AiLessonObject>(`select * from ai_lesson where slug = '${STORY}'`)
    const good = rows[0] as AiLessonObject
    const broken: AiLessonObject = {
      ...good,
      worked_example: 'Secondary lessons start with a guess',
      activity: { mode: 'story', scenes: good.activity?.mode === 'story' ? good.activity.scenes.map((x) => ({ ...x, choices: x.choices.filter((c) => !c.good) })) : [] },
      goal: '',
      practice: { ...good.practice, question: '', items: good.practice.items.slice(1) },
    }
    const paths = validateAiLesson(broken).map((x) => x.path)
    expect(paths).toEqual(expect.arrayContaining(['lesson.goal', 'practice.question', 'worked_example', 'activity.scenes[0].choices', 'practice.items', 'practice.items[2].hint']))
  })

  it('the migrations and seeds are safe to run twice, and the first 9 lessons are gone', async () => {
    await runSqlFiles(pool, await listSqlFiles('migrate'))
    await runSqlFiles(pool, await listSqlFiles('seed'))
    expect((await pool.query('select count(*)::int as n from ai_lesson')).rows[0]).toEqual({ n: 27 })
    expect((await server.get('/api/ai-lessons/is-it-ai?lang=en')).status).toBe(404)
  })

  it('T-12 (AC-2): lists every level in order, with the signed-in student’s status', async () => {
    const out = await list()
    expect(out.data.map((l) => `${l.level}:${l.number}`)).toEqual(
      ['primary', 'secondary', 'high_school'].flatMap((level) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${level}:${n}`)),
    )
    expect(out.data.every((l) => l.status === null && !l.recallDue && l.hasActivity)).toBe(true)

    const minh = await newStudent('Minh')
    await finishSort(minh)
    await start(TRAIN, minh)
    const mine = (await list(minh)).data.filter((l) => l.level === 'secondary')
    expect(mine.slice(0, 3).map((l) => l.status)).toEqual(['finished', 'in_progress', 'not_started'])
  })

  it('T-12 (AC-11): the Practice list shows started AI lessons', async () => {
    const minh = await newStudent('Minh')
    await start(TRAIN, minh)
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
    const page = await lesson(TRAIN)
    expect(page).toMatchObject({
      level: 'secondary', unit: 1, number: 2, total: 9, mode: 'train', status: null, workedExample: null,
      next: { slug: STORY },
    })
    expect(page.goal).toMatch(/examples you choose/)
    expect(page.task).toMatch(/at least 9 of 10/)
    expect(page.prediction?.correctOptionId).toBeNull()
    expect(JSON.stringify(page.prediction)).not.toMatch(/"correct"/)
    expect((await lesson('build-it-in-order')).next).toBeNull()
    expect((await server.get('/api/ai-lessons/no-such-lesson?lang=en')).status).toBe(404)
    expect((await server.get('/api/ai-lessons?lang=de')).status).toBe(400)
  })

  it('Primary has a worked example in place of the guess', async () => {
    const page = await lesson(PRIMARY)
    expect(page.prediction).toBeNull()
    expect(page.workedExample).toMatch(/a cat/)
    expect((await lesson(PRIMARY, undefined, 'fr')).workedExample).toMatch(/un chat/)
    const minh = await newStudent('Minh')
    const guess = await server.post(`/api/ai-lessons/${PRIMARY}/prediction?lang=en`, { optionId: 'a' }, { cookie: minh })
    expect(guess.status).toBe(422)
    await start(PRIMARY, minh)
    const play = await session(PRIMARY, minh)
    expect(play.learning.prediction).toBeNull()
    expect(play.lesson).toMatchObject({ workedExample: page.workedExample, goal: page.goal, task: page.task, bigIdea: page.bigIdea })
  })

  it('T-13 (AC-12, E-5): falls back to English field by field', async () => {
    await pool.query(
      `update ai_lesson set translations = translations #- '{vi,hook}' where slug = '${TRAIN}'`,
    )
    try {
      const page = await lesson(TRAIN, undefined, 'vi')
      expect(page.title).toBe('Cho máy “ăn” dữ liệu')
      expect(page.hook).toBe('Our mango sorter throws away sweet green mangoes and keeps hard yellow ones. What did we feed it?')
    } finally {
      await runSqlFiles(pool, (await listSqlFiles('seed')).filter((f) => f.endsWith('045_ai-secondary.sql')))
    }
  })

  it('T-11 (AC-3): the activity and the learning posts need sign-in', async () => {
    expect((await server.post(`/api/ai-practice/${SORT}/start`, {})).status).toBe(401)
    expect((await server.get(`/api/ai-practice/${SORT}/session?lang=en`)).status).toBe(401)
    expect((await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'a' })).status).toBe(401)
  })

  it('serves the session in the request’s language, and 409 before the lesson is started', async () => {
    const minh = await newStudent('Minh')
    expect((await server.get(`/api/ai-practice/${SORT}/session?lang=en`, { cookie: minh })).status).toBe(409)
    await start(SORT, minh)
    const fr = await session(SORT, minh, 'fr')
    expect(fr.activity.mode).toBe('sort')
    expect(fr.activity.mode === 'sort' && fr.activity.bins[0]?.label).toBe('L’IA sait le faire')
    expect(fr.progress).toMatchObject({ attempt: 1, state: null, stateVersion: 0, mistakes: 0 })
    expect(fr.learning.whatIfs.map((w) => [w.id, w.done])).toEqual([['trained-longer', false], ['says-i-feel', false]])
    expect(JSON.stringify(fr.learning)).not.toMatch(/"correct"|"why"/)
  })

  it('T-7 (AC-8, AC-6): a wrong bin is one mistake, the finish gives stars once, a repeated save none', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const wrong = await save(SORT, minh, {
      stateVersion: 0,
      state: { mode: 'sort', placed: [{ card: 'dream', bin: 'can' }] },
      seconds: 5,
    })
    expect((wrong.body as SaveBody).progress.mistakes).toBe(1)
    expect((wrong.body as SaveBody).done).toBe(false)

    const done = await save(SORT, minh, { stateVersion: 1, state: SORTED, seconds: 5 })
    const body = done.body as SaveBody
    expect(body.done).toBe(true)
    expect(body.progress.mistakes).toBe(1)
    expect(body.stars?.awards.map((a) => [a.kind, a.stars, a.contentKind, a.contentTitle])).toEqual([
      ['first', 100, 'ai_lesson', 'Can, can’t, partly'],
    ])
    expect(await stars(minh)).toBe(100)

    const again = await save(SORT, minh, { stateVersion: 2, state: SORTED, seconds: 5 })
    expect((again.body as SaveBody).stars).toBeUndefined()
    expect(await stars(minh)).toBe(100)
  })

  it('a clean finish also earns the clean stars; a stale version is a 409 with the server’s progress', async () => {
    const minh = await newStudent('Minh')
    const body = await finishSort(minh)
    expect(body.stars?.awards.map((a) => a.kind)).toEqual(['first', 'clean'])
    const stale = await save(SORT, minh, { stateVersion: 0, state: SORTED, seconds: 1 })
    expect(stale.status).toBe(200)
    const restart = await server.post(`/api/ai-practice/${SORT}/session/restart`, {}, { cookie: minh })
    const fresh = (restart.body as { progress: AiProgress }).progress
    expect(fresh).toMatchObject({ attempt: 2, state: null, mistakes: 0, attemptFinishedAt: null })
    const conflict = await save(SORT, minh, { stateVersion: 0, state: SORTED, seconds: 1 })
    expect(conflict.status).toBe(409)
    expect((conflict.body as { progress: AiProgress }).progress.stateVersion).toBe(fresh.stateVersion)
  })

  it('T-8 (E-2): a state naming an unknown bin is a 422, and nothing is saved', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const res = await save(SORT, minh, { stateVersion: 0, state: { mode: 'sort', placed: [{ card: 'dream', bin: 'maybe' }] }, seconds: 1 })
    expect(res.status).toBe(422)
    expect((res.body as ApiErrorBody).error.details).toEqual([expect.objectContaining({ field: 'state' })])
    expect((await session(SORT, minh)).progress.stateVersion).toBe(0)
    const shape = await save(SORT, minh, { stateVersion: 0, state: { mode: 'sort' }, seconds: 1 })
    expect(shape.status).toBe(422)
    const mode = await save(SORT, minh, { stateVersion: 0, state: { mode: 'story', picks: [] }, seconds: 1 })
    expect(mode.status).toBe(422)
  })

  it('AC-5: the mango sorter with its 3 seeded examples scores low and is not done; more examples finish it', async () => {
    const minh = await newStudent('Minh')
    await start(TRAIN, minh)
    const starting = ['ripe-yellow', 'ripe-gold', 'hard-green']
    const low = await save(TRAIN, minh, { stateVersion: 0, state: { mode: 'train', training: starting, tests: [starting] }, seconds: 10 })
    expect((low.body as SaveBody).done).toBe(false)
    const more = [...starting, 'ripe-green', 'hard-yellow']
    const high = await save(TRAIN, minh, { stateVersion: 1, state: { mode: 'train', training: more, tests: [starting, more] }, seconds: 10 })
    expect((high.body as SaveBody).done).toBe(true)
    expect((high.body as SaveBody).progress.mistakes).toBe(0)
  })

  it('AC-7: a failed run is one mistake', async () => {
    const minh = await newStudent('Minh')
    await start('build-it-in-order', minh)
    const noLabels = ['ask', 'collect', 'train']
    const res = await save('build-it-in-order', minh, { stateVersion: 0, state: { mode: 'sequence', program: noLabels, runs: [noLabels] }, seconds: 3 })
    expect((res.body as SaveBody).progress.mistakes).toBe(1)
  })

  it('a story: a choice that goes badly is one mistake, the last good one finishes it; out of order is a 422', async () => {
    const minh = await newStudent('Minh')
    await start(STORY, minh)
    const { activity } = await session(STORY, minh)
    if (activity.mode !== 'story') throw new Error('not a story')
    const pick = (scene: number, good: boolean) => {
      const own = activity.scenes[scene]
      return { scene: own?.id ?? '', choice: own?.choices.find((c) => c.good === good)?.id ?? '' }
    }
    const early = await save(STORY, minh, { stateVersion: 0, state: { mode: 'story', picks: [pick(1, true)] }, seconds: 1 })
    expect(early.status).toBe(422)
    const bad = await save(STORY, minh, { stateVersion: 0, state: { mode: 'story', picks: [pick(0, false)] }, seconds: 1 })
    expect(bad.body).toMatchObject({ done: false, progress: { mistakes: 1 } })
    const all = [pick(0, false), ...activity.scenes.map((_, i) => pick(i, true))]
    const end = await save(STORY, minh, { stateVersion: 1, state: { mode: 'story', picks: all }, seconds: 1 })
    expect(end.body).toMatchObject({ done: true, progress: { mistakes: 1, status: 'finished' } })
  })

  it('the guess: saves the latest pick and returns the answer and why; 422 for an unknown option', async () => {
    const minh = await newStudent('Minh')
    const res = await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'b' }, { cookie: minh })
    const body = res.body as AiPredictionResult
    expect(body.myGuess).toEqual({ optionId: 'b', correct: false })
    expect(body.correctOptionId).toBe('a')
    expect(body.why).toMatch(/Having feelings isn’t a pattern/)
    expect((await lesson(SORT, minh)).prediction?.myGuess).toEqual({ optionId: 'b', correct: false })
    await start(SORT, minh)
    expect((await session(SORT, minh)).learning.prediction?.myGuess).toEqual({ optionId: 'b', correct: false })
    const bad = await server.post(`/api/ai-lessons/${SORT}/prediction?lang=en`, { optionId: 'nope' }, { cookie: minh })
    expect(bad.status).toBe(422)
  })

  it('T-9 (AC-9): a What if on a finished lesson gives the result and leaves the attempt as it was; 409 before', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    const early = await server.post(`/api/ai-practice/${SORT}/what-ifs/trained-longer?lang=en`, { guessOptionId: 'b' }, { cookie: minh })
    expect(early.status).toBe(409)
    const finished = (await finishSort(minh)).progress
    const totalBefore = await stars(minh)

    const res = await server.post(`/api/ai-practice/${SORT}/what-ifs/trained-longer?lang=en`, { guessOptionId: 'a' }, { cookie: minh })
    expect(res.status).toBe(200)
    const result = res.body as WhatIfResult
    expect(result).toMatchObject({ correct: false, correctOptionId: 'b' })
    expect(result.why).toMatch(/more calculating isn’t feeling/)

    const after = await session(SORT, minh)
    expect(after.progress).toEqual(finished)
    expect(after.learning.whatIfs.find((w) => w.id === 'trained-longer')).toMatchObject({ done: true, myGuess: 'a' })
    expect(await stars(minh)).toBe(totalBefore)
    expect((await server.post(`/api/ai-practice/${SORT}/what-ifs/nope?lang=en`, { guessOptionId: 'x' }, { cookie: minh })).status).toBe(404)
    expect((await server.post(`/api/ai-practice/${SORT}/what-ifs/trained-longer?lang=en`, { guessOptionId: 'x' }, { cookie: minh })).status).toBe(422)
  })

  it('T-10 (AC-10, E-3): recall round 1 a day after the finish: +10, round 2 due in 3 days; posting it again is a 409', async () => {
    const minh = await newStudent('Minh')
    await finishSort(minh)
    const answers = { round: 1, answers: [{ questionId: 'good-at', optionId: 'a' }, { questionId: 'partly-means', optionId: 'b' }] }
    expect((await lesson(SORT, minh)).recall).toBeNull()
    expect((await server.post(`/api/ai-lessons/${SORT}/recall?lang=en`, answers, { cookie: minh })).status).toBe(409)

    advance(DAY + HOUR)
    expect((await lesson(SORT, minh)).recall?.round).toBe(1)
    expect((await summary(SORT, minh))?.recallDue).toBe(true)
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
    expect((await summary(SORT, minh))?.recallDue).toBe(false)
  })

  it('caps active time at the wall clock, as the lab does', async () => {
    const minh = await newStudent('Minh')
    await start(SORT, minh)
    await server.post(`/api/ai-practice/${SORT}/session/tick`, { seconds: 5 }, { cookie: minh })
    advance(3)
    const tick = await server.post(`/api/ai-practice/${SORT}/session/tick`, { seconds: 600 }, { cookie: minh })
    expect((tick.body as { activeSeconds: number }).activeSeconds).toBe(5 + 3 + 2)
  })

  describe('practice', () => {
    const items = (slug: string, cookie: string, lang = 'en') => server.get(`/api/ai-practice/${slug}/items?lang=${lang}`, { cookie })
    const mix = async (cookie: string, level = 'secondary') =>
      ((await server.get(`/api/ai-practice/mix?level=${level}&lang=en`, { cookie })).body as AiPracticeSet).items
    const answer = (slug: string, cookie: string, itemId: string, optionId: string) =>
      server.post(`/api/ai-practice/${slug}/answers?lang=en`, { itemId, optionId }, { cookie })
    const finishTrain = async (cookie: string) => {
      const all = ['ripe-yellow', 'ripe-gold', 'hard-green', 'ripe-green', 'hard-yellow']
      await start(TRAIN, cookie)
      await save(TRAIN, cookie, { stateVersion: 0, state: { mode: 'train', training: all, tests: [all] }, seconds: 5 })
    }

    it('opens once the lesson is finished: 3 questions with a hint, 5 without, and never the answer', async () => {
      const minh = await newStudent('Minh')
      expect((await server.get(`/api/ai-practice/${SORT}/items?lang=en`)).status).toBe(401)
      expect((await items(SORT, minh)).status).toBe(409)
      expect((await answer(SORT, minh, 'q1', 'can')).status).toBe(409)
      await finishSort(minh)
      const set = (await items(SORT, minh)).body as AiPracticeSet
      expect(set.items.map((i) => i.hint !== null)).toEqual([true, true, true, false, false, false, false, false])
      expect(set.items.every((i) => i.lastCorrect === null && i.lesson.slug === SORT)).toBe(true)
      expect(JSON.stringify(set)).not.toMatch(/"answer"|"why"|"correct"/)
      expect(set.bigIdea).toBeTruthy()
      expect(set.items.every((i) => i.question === 'Can AI do this?' && i.options.every((o) => o.means))).toBe(true)
      const vi = (await items(SORT, minh, 'vi')).body as AiPracticeSet
      expect(vi.items[0]?.question).toBe('AI có làm được việc này không?')
      expect(vi.items[0]?.hint).toBe('Có quy luật nào trong nhiều dữ liệu không?')
      expect((await items('no-such-lesson', minh)).status).toBe(404)
    })

    it('checks an answer with its reason, keeps the first try, and gives or takes no stars', async () => {
      const minh = await newStudent('Minh')
      await finishSort(minh)
      const before = await stars(minh)
      const wrong = (await answer(SORT, minh, 'q1', 'cannot')).body as AiPracticeResult
      expect(wrong).toMatchObject({ correct: false, correctOptionId: 'can' })
      expect(wrong.why).toMatch(/pattern/)
      expect(((await answer(SORT, minh, 'q1', 'can')).body as AiPracticeResult).correct).toBe(true)
      const { rows } = await pool.query('select first_correct, last_correct, tries from ai_practice_answer')
      expect(rows).toEqual([{ first_correct: false, last_correct: true, tries: 2 }])
      expect(((await items(SORT, minh)).body as AiPracticeSet).items[0]?.lastCorrect).toBe(true)
      expect(await stars(minh)).toBe(before)
      expect((await answer(SORT, minh, 'q99', 'can')).status).toBe(422)
      expect((await answer(SORT, minh, 'q1', 'maybe')).status).toBe(422)
      expect((await server.post(`/api/ai-practice/${SORT}/answers?lang=en`, { itemId: 1 }, { cookie: minh })).status).toBe(422)
    })

    it('mixes 8 questions from 2 or more finished lessons of a level, missed ones first, without hints', async () => {
      const minh = await newStudent('Minh')
      await finishSort(minh)
      expect(await mix(minh)).toEqual([])
      await finishTrain(minh)
      await answer(SORT, minh, 'q5', 'can')
      await answer(SORT, minh, 'q1', 'can')
      const set = await mix(minh)
      expect(set).toHaveLength(8)
      expect(set[0]).toMatchObject({ lesson: { slug: SORT }, id: 'q5', lastCorrect: false })
      expect(new Set(set.map((i) => i.lesson.slug))).toEqual(new Set([SORT, TRAIN]))
      expect(set.every((i) => i.hint === null)).toBe(true)
      expect(set.some((i) => i.lesson.slug === SORT && i.id === 'q1')).toBe(false)
      expect(await mix(minh, 'primary')).toEqual([])
      expect((await server.get('/api/ai-practice/mix?level=adult&lang=en', { cookie: minh })).status).toBe(400)
    })
  })
})
