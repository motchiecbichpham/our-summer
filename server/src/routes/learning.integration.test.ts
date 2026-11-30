// The lab learning loop against a test database (docs/specs/lab-learning-loop.md, "Test plan").
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { BENCHES, WHAT_IFS } from '../lab/fixtures.js'
import { clock } from '../practice/tick.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type ExperimentDetail } from '../types/experiment.js'
import { type ApiErrorBody } from '../types/errors.js'
import { type LabSession } from '../types/labPractice.js'
import { type PredictionResult, type RecallResult, type WhatIfResult } from '../types/learning.js'
import { type PracticeList } from '../types/practice.js'
import { type StarSummary } from '../types/stars.js'

const testUrl = process.env.TEST_DATABASE_URL
const SLUG = 'mini-volcano'
const HOUR = 60 * 60
const DAY = 24 * HOUR
const VOLCANO = BENCHES.find((b) => b.name === 'the volcano')!.bench
const NO_SOAP = WHAT_IFS.find((w) => w.slug === SLUG && w.id === 'no-soap')!

describe.skipIf(!testUrl)('the lab learning loop against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let now = new Date('2026-11-30T10:00:00Z')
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
  const detail = async (cookie?: string) => (await server.get(`/api/experiments/${SLUG}?lang=en`, { cookie })).body as ExperimentDetail
  const guess = (cookie: string | undefined, body: unknown) =>
    server.post(`/api/experiments/${SLUG}/prediction?lang=en`, body, { cookie })
  const recall = (cookie: string, body: unknown) => server.post(`/api/experiments/${SLUG}/recall?lang=en`, body, { cookie })
  const stars = async (cookie: string) => ((await server.get('/api/stars?lang=en', { cookie })).body as StarSummary).total
  const finish = async (cookie: string) => {
    await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie })
    const res = await server.post(`/api/lab-practice/${SLUG}/session/bench`, { benchVersion: 0, bench: VOLCANO, seconds: 30 }, { cookie })
    expect(res.status).toBe(200)
  }
  const allRight = { round: 1, answers: [{ questionId: 'which-gas', optionId: 'carbon-dioxide' }, { questionId: 'soap-job', optionId: 'traps-gas' }] }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    await pool.query('truncate app_user restart identity cascade')
    now = new Date('2026-11-30T10:00:00Z')
    vi.spyOn(clock, 'now').mockImplementation(() => now)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server?.close()
    await pool.end()
  })

  it('T-1: shows the question but no right answer before the student has answered', async () => {
    const minh = await newStudent('Minh')
    for (const view of [await detail(), await detail(minh)]) {
      expect(view.prediction?.options.map((o) => o.id)).toEqual(['nothing', 'foam', 'hard'])
      expect(view.prediction?.correctOptionId).toBeNull()
      expect(view.prediction?.myGuess).toBeNull()
      expect(view.recall).toBeNull()
      expect(JSON.stringify(view.prediction)).not.toMatch(/"correct"/)
    }
    await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie: minh })
    const session = (await server.get(`/api/lab-practice/${SLUG}/session?lang=en`, { cookie: minh })).body as LabSession
    expect(session.learning.prediction?.myGuess).toBeNull()
    expect(session.learning.whatIfs.map((w) => [w.id, w.done])).toEqual([['no-soap', false], ['salt', false]])
    expect(JSON.stringify(session.learning)).not.toMatch(/"correct"|"why"|"answer"/)
  })

  it('T-2: saves the latest guess, and shows the answer once guessed', async () => {
    const minh = await newStudent('Minh')
    expect((await guess(undefined, { optionId: 'foam' })).status).toBe(401)
    const wrong = await guess(minh, { optionId: 'nothing' })
    expect(wrong.status).toBe(200)
    expect(wrong.body as PredictionResult).toMatchObject({ myGuess: { optionId: 'nothing', correct: false }, correctOptionId: 'foam' })
    expect((wrong.body as PredictionResult).phenomenon).toMatch(/carbon dioxide/)
    expect((await detail(minh)).prediction).toMatchObject({ myGuess: { optionId: 'nothing', correct: false }, correctOptionId: 'foam' })
    await guess(minh, { optionId: 'foam' })
    expect((await detail(minh)).prediction?.myGuess).toEqual({ optionId: 'foam', correct: true })
  })

  it('refuses an unknown option, a bad body and an attempt that is not the current one', async () => {
    const minh = await newStudent('Minh')
    const unknown = await guess(minh, { optionId: 'lava' })
    expect(unknown.status).toBe(422)
    expect((unknown.body as ApiErrorBody).error.details[0]?.field).toBe('optionId')
    expect((await guess(minh, { optionId: 7 })).status).toBe(422)
    expect((await guess(minh, { optionId: 'foam', attempt: 2 })).status).toBe(422)
    await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie: minh })
    expect((await guess(minh, { optionId: 'foam', attempt: 1 })).status).toBe(200)
    const session = (await server.get(`/api/lab-practice/${SLUG}/session?lang=en`, { cookie: minh })).body as LabSession
    expect(session.learning.prediction?.guessedInAttempt).toBe(1)
    expect((await server.post('/api/experiments/no-such-lab/prediction?lang=en', { optionId: 'foam' }, { cookie: minh })).status).toBe(404)
  })

  it('answers in the asked language', async () => {
    const minh = await newStudent('Minh')
    const vi = (await server.get(`/api/experiments/${SLUG}?lang=vi`, { cookie: minh })).body as ExperimentDetail
    expect(vi.prediction?.question).toBe('Điều gì sẽ xảy ra khi em đổ giấm vào?')
  })

  it('T-4, BR-1: round 1 is due a day after the first finish; both right earns 10 stars and round 2 in 3 days', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    expect((await detail(minh)).prediction?.correctOptionId).toBe('foam')
    advance(23 * HOUR)
    expect((await detail(minh)).recall).toBeNull()
    expect((await recall(minh, allRight)).status).toBe(409)
    advance(2 * HOUR)
    const due = (await detail(minh)).recall
    expect(due?.round).toBe(1)
    expect(due?.questions.map((q) => q.id)).toEqual(['which-gas', 'soap-job'])
    expect(JSON.stringify(due)).not.toMatch(/"correct"|"why"/)

    const before = await stars(minh)
    const res = await recall(minh, allRight)
    expect(res.status).toBe(200)
    const body = res.body as RecallResult
    expect(body.results.every((r) => r.correct)).toBe(true)
    expect(body.results[0]?.why).toMatch(/carbon dioxide/)
    expect(body.stars?.awards).toEqual([expect.objectContaining({ kind: 'recall', stars: 10, contentSlug: SLUG })])
    expect(body.nextDueAt).toBe(new Date(now.getTime() + 3 * DAY * 1000).toISOString())
    expect(await stars(minh)).toBe(before + 10)
    expect((await detail(minh)).recall).toBeNull()
  })

  it('T-5, E-2: the same round twice is refused, and the stars come once', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    advance(DAY)
    expect((await recall(minh, allRight)).status).toBe(200)
    const total = await stars(minh)
    expect((await recall(minh, allRight)).status).toBe(409)
    expect(await stars(minh)).toBe(total)
  })

  it('moves on without stars when an answer is wrong, and has nothing after round 3', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    advance(DAY)
    const wrong = { ...allRight, answers: [{ questionId: 'which-gas', optionId: 'oxygen' }, allRight.answers[1]] }
    const res = (await recall(minh, wrong)).body as RecallResult
    expect(res.results.map((r) => [r.correct, r.correctOptionId])).toEqual([[false, 'carbon-dioxide'], [true, 'traps-gas']])
    expect(res.stars).toBeNull()
    advance(3 * DAY)
    expect((await recall(minh, { ...allRight, round: 2 })).status).toBe(200)
    advance(7 * DAY)
    const last = (await recall(minh, { ...allRight, round: 3 })).body as RecallResult
    expect(last.nextDueAt).toBeNull()
    advance(30 * DAY)
    expect((await detail(minh)).recall).toBeNull()
  })

  it('refuses missing, repeated and unknown answers', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    advance(DAY)
    expect((await recall(minh, { round: 1, answers: [allRight.answers[0]] })).status).toBe(422)
    expect((await recall(minh, { round: 1, answers: [allRight.answers[0], allRight.answers[0]] })).status).toBe(422)
    expect((await recall(minh, { round: 1, answers: [allRight.answers[0], { questionId: 'soap-job', optionId: 'magic' }] })).status).toBe(422)
    expect((await recall(minh, { round: 4, answers: allRight.answers })).status).toBe(422)
    expect((await detail(minh)).recall?.round).toBe(1)
  })

  it('shows the "Remember it?" chip in Practice only when a round is due', async () => {
    const minh = await newStudent('Minh')
    await finish(minh)
    const due = async () => {
      const list = (await server.get('/api/practice?lang=en', { cookie: minh })).body as PracticeList
      const item = list.items.find((i) => i.type === 'experiment')
      return item?.type === 'experiment' ? item.recallDue : undefined
    }
    expect(await due()).toBe(false)
    advance(DAY)
    expect(await due()).toBe(true)
  })

  it('T-8: a What if checks the bench on the changed rules and changes nothing in the attempt', async () => {
    const minh = await newStudent('Minh')
    const url = `/api/lab-practice/${SLUG}/what-ifs/no-soap?lang=en`
    const run = { guessOptionId: 'bubbles', bench: NO_SOAP.bench }
    await server.post(`/api/lab-practice/${SLUG}/start`, {}, { cookie: minh })
    expect((await server.post(url, run, { cookie: minh })).status).toBe(409)

    await finish(minh)
    const before = (await server.get(`/api/lab-practice/${SLUG}/session?lang=en`, { cookie: minh })).body as LabSession
    const total = await stars(minh)

    const half = await server.post(url, { ...run, bench: NO_SOAP.bench.slice(0, -1) }, { cookie: minh })
    expect(half.status).toBe(422)
    expect((await server.post(url, { ...run, guessOptionId: 'lava' }, { cookie: minh })).status).toBe(422)
    expect((await server.post(`/api/lab-practice/${SLUG}/what-ifs/no-such?lang=en`, run, { cookie: minh })).status).toBe(404)

    const res = await server.post(url, run, { cookie: minh })
    expect(res.status).toBe(200)
    expect(res.body as WhatIfResult).toMatchObject({ correct: true, correctOptionId: 'bubbles' })
    expect((res.body as WhatIfResult).why).toMatch(/nothing traps it/)

    const after = (await server.get(`/api/lab-practice/${SLUG}/session?lang=en`, { cookie: minh })).body as LabSession
    expect(after.progress).toEqual(before.progress)
    expect(after.learning.whatIfs.find((w) => w.id === 'no-soap')).toMatchObject({ done: true, myGuess: 'bubbles' })
    expect(await stars(minh)).toBe(total)
  })

  it('BR-5: deleting the account removes the learning rows', async () => {
    const minh = await newStudent('Minh')
    await guess(minh, { optionId: 'foam' })
    expect((await pool.query('select 1 from experiment_learning')).rowCount).toBe(1)
    await pool.query('delete from app_user')
    expect((await pool.query('select 1 from experiment_learning')).rowCount).toBe(0)
  })
})
