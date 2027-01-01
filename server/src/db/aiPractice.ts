// An AI lesson's activity (docs/specs/ai-basics.md, FR-3 to FR-7): the session, active time, saves that finish the
// attempt with stars, restarts, and What ifs. Works like the lab (db/labPractice.ts), with a state instead of a bench.
import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import { isDone, newMistakes, initialState, stateProblem } from '../ai/check.js'
import { AI_WHAT_IF_FIELDS, type AiActivityObject, type AiLearningObject, localizeActivity } from '../content/aiShapes.js'
import { LEARNING_QUESTION_FIELDS } from '../content/shapes.js'
import { correctOption, guessOf, type LearningState, optionsFor } from '../learning/views.js'
import { cappedSeconds, clock } from '../practice/tick.js'
import {
  type AiActivity,
  type AiProgress,
  type AiSession,
  type AiSessionLearning,
  type AiState,
} from '../types/aiBasics.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { type WhatIfResult } from '../types/learning.js'
import { type ProgressInfo, type ProgressStatus } from '../types/practice.js'
import { type StarResult } from '../types/stars.js'
import { findLesson, inTransaction, loadLearning, toLearningState } from './aiLessons.js'
import { localize } from './localize.js'
import { translated } from './sql.js'
import { insertAwards } from './stars.js'
import { recordStudyTime } from './studyTime.js'

type ProgressRow = {
  status: ProgressStatus
  attempt: number
  state: AiState | null
  state_version: number
  active_seconds: number
  last_tick_at: Date | null
  mistakes: number
  best_seconds: number | null
  attempt_finished_at: Date | null
  finished_at: Date | null
}

const PROGRESS_COLUMNS = `p.status, p.attempt, p.state, p.state_version, p.active_seconds, p.last_tick_at,
  p.mistakes, p.best_seconds, p.attempt_finished_at, p.finished_at`

const toProgress = (row: ProgressRow): AiProgress => ({
  status: row.status,
  attempt: row.attempt,
  state: row.state,
  stateVersion: row.state_version,
  activeSeconds: row.active_seconds,
  mistakes: row.mistakes,
  bestSeconds: row.best_seconds,
  attemptFinishedAt: row.attempt_finished_at ? row.attempt_finished_at.toISOString() : null,
})

// --- Start ---

type InfoRow = { status: ProgressStatus; started_at: Date; last_opened_at: Date; finished_at: Date | null }

/** Opens the lesson's progress (or marks it opened again); null for an unknown lesson or one with no activity. */
export async function startLesson(userId: number, slug: string): Promise<ProgressInfo | null> {
  const result = await pool.query<InfoRow>(
    `insert into ai_lesson_progress (user_id, lesson_id, status)
     select $1, al.id, 'in_progress' from ai_lesson al
      where al.slug = $2 and al.status = 'published' and al.activity is not null
     on conflict (user_id, lesson_id) do update set last_opened_at = now()
     returning status, started_at, last_opened_at, finished_at`,
    [userId, slug],
  )
  const row = result.rows[0]
  return row
    ? {
        status: row.status,
        startedAt: row.started_at.toISOString(),
        lastOpenedAt: row.last_opened_at.toISOString(),
        finishedAt: row.finished_at ? row.finished_at.toISOString() : null,
      }
    : null
}

// --- Session ---

type SessionRow = {
  id: number
  slug: string
  level: AgeGroup
  number: number
  title: string
  goal: string
  task: string
  hook: string
  big_idea: string
  summary: string
  minutes: number
  worked_example: string | null
  activity: AiActivityObject | null
  learning: AiLearningObject
}

function learningView(learning: AiLearningObject, state: LearningState, lang: ContentLang): AiSessionLearning {
  const { prediction } = learning
  return {
    prediction: prediction && {
      question: localize(prediction, lang, LEARNING_QUESTION_FIELDS).question,
      options: optionsFor(prediction.options, lang),
      myGuess: guessOf({ prediction }, state),
    },
    whatIfs: learning.what_ifs.map((w) => {
      const text = localize(w, lang, AI_WHAT_IF_FIELDS)
      const saved = state.whatIfs[w.id]
      return {
        id: w.id,
        label: text.label,
        question: text.question,
        options: optionsFor(w.options, lang),
        state: w.state,
        done: !!saved,
        myGuess: saved && w.options.some((o) => o.id === saved.guess) ? saved.guess : null,
      }
    }),
  }
}

export type AiSessionResult = { kind: 'ok'; session: AiSession } | { kind: 'not-found' } | { kind: 'not-started' }

export async function getAiSession(userId: number, slug: string, lang: ContentLang): Promise<AiSessionResult> {
  const tr = (column: string) => translated('al', '$2', column)
  const result = await pool.query<SessionRow>(
    `select al.id, al.slug, al.level, al.number, ${tr('title')} as title, ${tr('goal')} as goal,
            ${tr('task')} as task, ${tr('hook')} as hook, ${tr('big_idea')} as big_idea, ${tr('summary')} as summary,
            al.minutes, ${tr('worked_example')} as worked_example, al.activity, al.learning
       from ai_lesson al where al.slug = $1 and al.status = 'published'`,
    [slug, lang],
  )
  const row = result.rows[0]
  if (!row?.activity) return { kind: 'not-found' }
  const progress = await pool.query<ProgressRow>(
    `select ${PROGRESS_COLUMNS} from ai_lesson_progress p where p.user_id = $1 and p.lesson_id = $2`,
    [userId, row.id],
  )
  const progressRow = progress.rows[0]
  if (!progressRow) return { kind: 'not-started' }
  const learning = toLearningState(await loadLearning(pool, userId, row.id))
  return {
    kind: 'ok',
    session: {
      lesson: {
        slug: row.slug,
        level: row.level,
        number: row.number,
        title: row.title,
        goal: row.goal,
        task: row.task,
        hook: row.hook,
        summary: row.summary,
        bigIdea: row.big_idea,
        minutes: row.minutes,
        workedExample: row.worked_example,
      },
      activity: localizeActivity(row.activity, lang),
      progress: toProgress(progressRow),
      learning: learningView(row.learning, learning, lang),
    },
  }
}

// --- Saves ---

type Locked = { db: PoolClient; lessonId: number; activity: AiActivity; row: ProgressRow }
type Missing = { kind: 'not-found' } | { kind: 'not-started' }

/** Runs `fn` in a transaction, with the student's progress row locked. */
async function withProgress<T>(userId: number, slug: string, fn: (locked: Locked) => Promise<T>): Promise<T | Missing> {
  return inTransaction<T | Missing>(async (db) => {
    const found = await db.query<{ id: number; activity: AiActivityObject | null }>(
      `select id, activity from ai_lesson where slug = $1 and status = 'published'`,
      [slug],
    )
    const lesson = found.rows[0]
    if (!lesson?.activity) return { kind: 'not-found' }
    const progress = await db.query<ProgressRow>(
      `select ${PROGRESS_COLUMNS} from ai_lesson_progress p where p.user_id = $1 and p.lesson_id = $2 for update`,
      [userId, lesson.id],
    )
    const row = progress.rows[0]
    if (!row) return { kind: 'not-started' }
    return fn({ db, lessonId: lesson.id, activity: localizeActivity(lesson.activity, 'en'), row })
  })
}

export type AiProgressResult = { kind: 'ok'; progress: AiProgress } | Missing

export async function addAiTime(userId: number, slug: string, seconds: number): Promise<AiProgressResult> {
  return withProgress(userId, slug, async ({ db, lessonId, row }) => {
    if (row.attempt_finished_at) return { kind: 'ok' as const, progress: toProgress(row) }
    const now = clock.now()
    const added = cappedSeconds(seconds, row.last_tick_at, now)
    const updated = await db.query<ProgressRow>(
      `update ai_lesson_progress p set active_seconds = p.active_seconds + $3, last_tick_at = $4
        where p.user_id = $1 and p.lesson_id = $2 returning ${PROGRESS_COLUMNS}`,
      [userId, lessonId, added, now],
    )
    await recordStudyTime(db, userId, added, now)
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}

export type AiStateInput = { stateVersion: number; state: AiState; seconds: number }

export type SaveStateResult =
  | { kind: 'ok'; progress: AiProgress; done: boolean; stars?: StarResult }
  | { kind: 'conflict'; progress: AiProgress }
  | { kind: 'invalid'; error: string }
  | Missing

/** Saves the state; new errors in it are mistakes, and the save that finishes the attempt gives its stars (FR-5, FR-6). */
export async function saveAiState(userId: number, slug: string, input: AiStateInput, lang: ContentLang = 'en'): Promise<SaveStateResult> {
  return withProgress<SaveStateResult>(userId, slug, async ({ db, lessonId, activity, row }) => {
    if (row.attempt_finished_at) return { kind: 'ok', progress: toProgress(row), done: true }
    if (row.state_version !== input.stateVersion) return { kind: 'conflict', progress: toProgress(row) }
    const problem = stateProblem(input.state, activity)
    if (problem) return { kind: 'invalid', error: problem }

    const mistakes = newMistakes(row.state ?? initialState(activity), input.state, activity)
    const done = isDone(input.state, activity)
    const now = clock.now()
    const added = cappedSeconds(input.seconds, row.last_tick_at, now)
    const seconds = row.active_seconds + added
    const updated = await db.query<ProgressRow>(
      `update ai_lesson_progress p
          set state = $3::jsonb,
              state_version = p.state_version + 1,
              active_seconds = $4::int,
              last_tick_at = $5::timestamptz,
              mistakes = p.mistakes + $6::int,
              last_opened_at = $5::timestamptz,
              attempt_finished_at = case when $7::boolean then $5::timestamptz end,
              best_seconds = case when $7::boolean then least(coalesce(p.best_seconds, $4::int), $4::int)
                                  else p.best_seconds end,
              status = case when $7::boolean then 'finished' else p.status end,
              finished_at = case when $7::boolean then coalesce(p.finished_at, $5::timestamptz) else p.finished_at end
        where p.user_id = $1 and p.lesson_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, lessonId, JSON.stringify(input.state), seconds, now, mistakes, done],
    )
    await recordStudyTime(db, userId, added, now)
    const progress = updated.rows[0] as ProgressRow
    if (!done) return { kind: 'ok', progress: toProgress(progress), done }
    const stars = await insertAwards(
      db,
      userId,
      {
        kind: 'ai_lesson',
        slug,
        firstFinish: row.finished_at === null,
        mistakes: progress.mistakes,
        seconds: progress.active_seconds,
        previousBest: row.best_seconds,
      },
      lang,
    )
    return { kind: 'ok', progress: toProgress(progress), done, stars }
  })
}

export async function restartAiLesson(userId: number, slug: string): Promise<AiProgressResult> {
  return withProgress(userId, slug, async ({ db, lessonId }) => {
    const updated = await db.query<ProgressRow>(
      `update ai_lesson_progress p
          set attempt = p.attempt + 1, state = null, state_version = p.state_version + 1,
              active_seconds = 0, mistakes = 0, last_tick_at = null, attempt_finished_at = null, last_opened_at = now()
        where p.user_id = $1 and p.lesson_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, lessonId],
    )
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}

// --- What if? ---

export type AiWhatIfRun = { kind: 'ok'; result: WhatIfResult } | { kind: 'not-found' } | { kind: 'not-finished' } | { kind: 'invalid'; message: string }

/** Records a What if's guess and returns the answer and why. The attempt doesn't change (FR-7). */
export async function runAiWhatIf(
  userId: number,
  slug: string,
  whatIfId: string,
  guessOptionId: string,
  lang: ContentLang,
): Promise<AiWhatIfRun> {
  return inTransaction<AiWhatIfRun>(async (db) => {
    const lesson = await findLesson(db, slug, lang)
    const whatIf = lesson?.learning.what_ifs.find((w) => w.id === whatIfId)
    if (!lesson || !whatIf) return { kind: 'not-found' }
    const option = whatIf.options.find((o) => o.id === guessOptionId)
    if (!option) return { kind: 'invalid', message: 'Not one of the options' }
    const row = await loadLearning(db, userId, lesson.id, true)
    if (!row?.finished_at) return { kind: 'not-finished' }
    await db.query(
      `update ai_lesson_learning
          set what_ifs = what_ifs || jsonb_build_object($3::text, jsonb_build_object('guess', $4::text, 'done_at', $5::timestamptz))
        where user_id = $1 and lesson_id = $2`,
      [userId, lesson.id, whatIf.id, option.id, clock.now()],
    )
    return {
      kind: 'ok',
      result: {
        correct: option.correct,
        correctOptionId: correctOption(whatIf.options)?.id ?? option.id,
        why: localize(whatIf, lang, AI_WHAT_IF_FIELDS).why,
      },
    }
  })
}
