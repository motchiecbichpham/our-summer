// AI Basics lessons (docs/specs/ai-basics.md): the list, a lesson page, and the learning loop's guess and "Remember
// it?" rounds, stored in `ai_lesson_learning` as the lab's are in `experiment_learning`.
import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import { type AiLearningObject } from '../content/aiShapes.js'
import { AI_PREDICTION_FIELDS } from '../content/aiShapes.js'
import { LEARNING_RECALL_FIELDS } from '../content/shapes.js'
import { dueRound, firstDueAt, nextDueAt, type RecallState } from '../learning/recall.js'
import { correctOption, type LearningState, NO_STATE, predictionView, recallView } from '../learning/views.js'
import { clock } from '../practice/tick.js'
import {
  type AiLessonDetail,
  type AiLessonStatus,
  type AiLessonSummary,
  type AiMode,
  type AiPredictionResult,
} from '../types/aiBasics.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { type ProgressStatus } from '../types/practice.js'
import { type RecallAnswer, type RecallResult, type RecallRound } from '../types/learning.js'
import { localize } from './localize.js'
import { translated } from './sql.js'
import { insertRecallAward } from './stars.js'

export type Db = Pick<PoolClient, 'query'>

/** Runs `fn` in a transaction. */
export async function inTransaction<T>(fn: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect()
  try {
    await db.query('begin')
    const result = await fn(db)
    await db.query('commit')
    return result
  } catch (err) {
    await db.query('rollback').catch(() => {})
    throw err
  } finally {
    db.release()
  }
}

// --- A student's learning row ---

export type LearningRow = {
  guess_option: string | null
  guess_correct: boolean | null
  recall_round: number
  recall_due_at: Date | null
  what_ifs: LearningState['whatIfs']
  finished_at: Date | null
}

const LEARNING_COLUMNS = `l.guess_option, l.guess_correct, coalesce(l.recall_round, 0)::int as recall_round,
         l.recall_due_at, coalesce(l.what_ifs, '{}') as what_ifs, p.finished_at`

export const toLearningState = (row: LearningRow | undefined): LearningState =>
  row ? { guessOption: row.guess_option, guessCorrect: row.guess_correct, guessAttempt: null, whatIfs: row.what_ifs } : NO_STATE

/** Round 1 is due a day after the first finish; a stored due date wins. */
const recallState = (row: LearningRow | undefined): RecallState => {
  if (!row) return { round: 0, dueAt: null }
  const dueAt = row.recall_due_at ?? (row.recall_round === 0 && row.finished_at ? firstDueAt(row.finished_at) : null)
  return { round: row.recall_round, dueAt }
}

/** The student's learning row for a lesson; with `lock`, created if missing and locked for this transaction. */
export async function loadLearning(db: Db, userId: number, lessonId: number, lock = false): Promise<LearningRow | undefined> {
  if (lock) {
    await db.query(`insert into ai_lesson_learning (user_id, lesson_id) values ($1, $2) on conflict do nothing`, [userId, lessonId])
    await db.query(`select 1 from ai_lesson_learning where user_id = $1 and lesson_id = $2 for update`, [userId, lessonId])
  }
  const result = await db.query<LearningRow>(
    `select ${LEARNING_COLUMNS}
       from (select $1::int as user_id, $2::int as lesson_id) k
       left join ai_lesson_learning l on l.user_id = k.user_id and l.lesson_id = k.lesson_id
       left join ai_lesson_progress p on p.user_id = k.user_id and p.lesson_id = k.lesson_id`,
    [userId, lessonId],
  )
  return result.rows[0]
}

export type LessonRow = { id: number; slug: string; title: string; learning: AiLearningObject }

export async function findLesson(db: Db, slug: string, lang: ContentLang): Promise<LessonRow | undefined> {
  const result = await db.query<LessonRow>(
    `select al.id, al.slug, ${translated('al', '$2', 'title')} as title, al.learning
       from ai_lesson al where al.slug = $1 and al.status = 'published'`,
    [slug, lang],
  )
  return result.rows[0]
}

// --- The list and a lesson page ---

type SummaryRow = {
  id: number
  slug: string
  level: AgeGroup
  unit: number
  number: number
  title: string
  summary: string
  mode: AiMode
  minutes: number
  has_activity: boolean
  status: ProgressStatus | null
} & Partial<LearningRow>

const SUMMARY_COLUMNS = (lang: string) => `al.id, al.slug, al.level, al.unit, al.number, ${translated('al', lang, 'title')} as title,
            ${translated('al', lang, 'summary')} as summary, al.mode, al.minutes, al.activity is not null as has_activity`

const statusOf = (signedIn: boolean, status: ProgressStatus | null): AiLessonStatus | null =>
  signedIn ? (status ?? 'not_started') : null

function toSummary(row: SummaryRow, signedIn: boolean, now: Date): AiLessonSummary {
  const learning = row.recall_round === undefined ? undefined : (row as LearningRow)
  return {
    slug: row.slug,
    level: row.level,
    unit: row.unit,
    number: row.number,
    title: row.title,
    summary: row.summary,
    mode: row.mode,
    minutes: row.minutes,
    hasActivity: row.has_activity,
    status: statusOf(signedIn, row.status),
    recallDue: signedIn && dueRound(recallState(learning), now) !== null,
  }
}

/** The levels from the youngest up, each in its own order. */
const LEVEL_ORDER = `array_position(array['primary', 'secondary', 'high_school'], al.level), al.number`

const PROGRESS_JOINS = `left join ai_lesson_progress p on p.lesson_id = al.id and p.user_id = $2
       left join ai_lesson_learning l on l.lesson_id = al.id and l.user_id = $2`

/** Every published lesson in order, with the student's status and due recall (none signed out). */
export async function listLessons(userId: number | null, lang: ContentLang): Promise<AiLessonSummary[]> {
  const result = await pool.query<SummaryRow>(
    `select ${SUMMARY_COLUMNS('$1')}, p.status, ${LEARNING_COLUMNS}
       from ai_lesson al
       ${PROGRESS_JOINS}
      where al.status = 'published'
      order by ${LEVEL_ORDER}`,
    [lang, userId],
  )
  const now = clock.now()
  return result.rows.map((row) => toSummary(row, userId !== null, now))
}

/** The lessons with these ids, for the Practice list (`recallDue` included). */
export async function lessonSummaries(userId: number, ids: number[], lang: ContentLang): Promise<Map<number, AiLessonSummary>> {
  if (ids.length === 0) return new Map()
  const result = await pool.query<SummaryRow>(
    `select ${SUMMARY_COLUMNS('$1')}, p.status, ${LEARNING_COLUMNS}
       from ai_lesson al
       ${PROGRESS_JOINS}
      where al.status = 'published' and al.id = any($3::int[])`,
    [lang, userId, ids],
  )
  const now = clock.now()
  return new Map(result.rows.map((row) => [row.id, toSummary(row, true, now)]))
}

type DetailRow = SummaryRow & {
  goal: string
  task: string
  hook: string
  big_idea: string
  worked_example: string | null
  mission: string
  learning: AiLearningObject
  total: number
}

export async function getLesson(slug: string, userId: number | null, lang: ContentLang): Promise<AiLessonDetail | null> {
  const result = await pool.query<DetailRow>(
    `select ${SUMMARY_COLUMNS('$1')}, ${translated('al', '$1', 'goal')} as goal, ${translated('al', '$1', 'task')} as task,
            ${translated('al', '$1', 'hook')} as hook,
            ${translated('al', '$1', 'big_idea')} as big_idea,
            ${translated('al', '$1', 'worked_example')} as worked_example, ${translated('al', '$1', 'mission')} as mission,
            al.learning, p.status,
            (select count(*)::int from ai_lesson x where x.status = 'published' and x.level = al.level) as total
       from ai_lesson al
       left join ai_lesson_progress p on p.lesson_id = al.id and p.user_id = $2
      where al.slug = $3 and al.status = 'published'`,
    [lang, userId, slug],
  )
  const row = result.rows[0]
  if (!row) return null
  const next = await pool.query<{ slug: string; title: string }>(
    `select al.slug, ${translated('al', '$1', 'title')} as title from ai_lesson al
      where al.status = 'published' and al.level = $2 and al.number > $3 order by al.number limit 1`,
    [lang, row.level, row.number],
  )
  const learning = userId === null ? undefined : await loadLearning(pool, userId, row.id)
  const round = dueRound(recallState(learning), clock.now())
  const { prediction } = row.learning
  return {
    slug: row.slug,
    level: row.level,
    unit: row.unit,
    number: row.number,
    total: row.total,
    title: row.title,
    summary: row.summary,
    goal: row.goal,
    task: row.task,
    hook: row.hook,
    bigIdea: row.big_idea,
    workedExample: row.worked_example,
    mission: row.mission,
    mode: row.mode,
    minutes: row.minutes,
    hasActivity: row.has_activity,
    status: statusOf(userId !== null, row.status),
    prediction: prediction && predictionView({ prediction }, toLearningState(learning), !!learning?.finished_at, lang),
    recall: round === null ? null : recallView(row.learning, round, lang),
    next: next.rows[0] ?? null,
  }
}

// --- The guess ---

export type AiPredictionSave = { kind: 'ok'; result: AiPredictionResult } | { kind: 'not-found' } | { kind: 'invalid'; message: string }

/** Saves the student's guess (the latest wins), and returns the answer and why. */
export async function saveAiPrediction(userId: number, slug: string, optionId: string, lang: ContentLang): Promise<AiPredictionSave> {
  const lesson = await findLesson(pool, slug, lang)
  if (!lesson) return { kind: 'not-found' }
  const { prediction } = lesson.learning
  if (!prediction) return { kind: 'invalid', message: 'This lesson has no guess' }
  const option = prediction.options.find((o) => o.id === optionId)
  if (!option) return { kind: 'invalid', message: 'Not one of the options' }
  await pool.query(
    `insert into ai_lesson_learning (user_id, lesson_id, guess_option, guess_correct, guessed_at)
     values ($1, $2, $3, $4, $5)
     on conflict (user_id, lesson_id) do update
       set guess_option = excluded.guess_option, guess_correct = excluded.guess_correct, guessed_at = excluded.guessed_at`,
    [userId, lesson.id, option.id, option.correct, clock.now()],
  )
  return {
    kind: 'ok',
    result: {
      myGuess: { optionId: option.id, correct: option.correct },
      correctOptionId: correctOption(prediction.options)?.id ?? option.id,
      why: localize(prediction, lang, AI_PREDICTION_FIELDS).why,
    },
  }
}

// --- Remember it? ---

export type AiRecallCheck =
  | { kind: 'ok'; result: RecallResult }
  | { kind: 'not-found' }
  | { kind: 'not-due' }
  | { kind: 'invalid'; message: string }

/** Checks a due round's answers, moves the rounds on, and gives 10 stars when every answer is right (BR-3). */
export async function checkAiRecall(
  userId: number,
  slug: string,
  round: RecallRound,
  answers: RecallAnswer[],
  lang: ContentLang,
): Promise<AiRecallCheck> {
  return inTransaction<AiRecallCheck>(async (db) => {
    const lesson = await findLesson(db, slug, lang)
    if (!lesson) return { kind: 'not-found' }
    const questions = lesson.learning.recall
    const given = new Map(answers.map((a) => [a.questionId, a.optionId]))
    if (given.size !== answers.length || answers.length !== questions.length || questions.some((q) => !given.has(q.id))) {
      return { kind: 'invalid', message: 'Answer every question once' }
    }
    if (questions.some((q) => !q.options.some((o) => o.id === given.get(q.id)))) {
      return { kind: 'invalid', message: 'An answer is not one of its question’s options' }
    }
    const now = clock.now()
    const row = await loadLearning(db, userId, lesson.id, true)
    if (dueRound(recallState(row), now) !== round) return { kind: 'not-due' }

    const results = questions.map((q) => {
      const right = correctOption(q.options)
      return {
        questionId: q.id,
        correct: given.get(q.id) === right?.id,
        correctOptionId: right?.id ?? '',
        why: localize(q, lang, LEARNING_RECALL_FIELDS).why,
      }
    })
    const next = nextDueAt(round, now)
    await db.query(`update ai_lesson_learning set recall_round = $3, recall_due_at = $4 where user_id = $1 and lesson_id = $2`, [
      userId,
      lesson.id,
      round,
      next,
    ])
    const stars = results.every((r) => r.correct) ? await insertRecallAward(db, userId, slug, round, lang, 'ai_lesson') : null
    return { kind: 'ok', result: { results, stars, nextDueAt: next ? next.toISOString() : null } }
  })
}
