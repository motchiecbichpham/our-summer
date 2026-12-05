// The lab learning loop's storage (docs/specs/lab-learning-loop.md): the guess, the "Remember it?" rounds and the
// What ifs done, in `experiment_learning`; the questions in `experiment.learning`.
import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import {
  type ExperimentLearning,
  LEARNING_RECALL_FIELDS,
  LEARNING_WHAT_IF_FIELDS,
} from '../content/shapes.js'
import { benchProblem, whatIfOutcome, whatIfRules } from '../lab/check.js'
import { dueRound, firstDueAt, nextDueAt, type RecallState } from '../learning/recall.js'
import { correctOption, type LearningState, NO_STATE, predictionView, recallView } from '../learning/views.js'
import { clock } from '../practice/tick.js'
import { type ContentLang } from '../types/lang.js'
import { type LabFact, type LabRules } from '../types/labPractice.js'
import {
  type PredictionResult,
  type PredictionView,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type RecallView,
  type WhatIfResult,
} from '../types/learning.js'
import { localize } from './localize.js'
import { translated } from './sql.js'
import { insertRecallAward } from './stars.js'

type Db = Pick<PoolClient, 'query'>

type StateRow = {
  guess_option: string | null
  guess_correct: boolean | null
  guess_attempt: number | null
  recall_round: number
  recall_due_at: Date | null
  what_ifs: LearningState['whatIfs']
  finished_at: Date | null
}

const STATE_SQL = `select l.guess_option, l.guess_correct, l.guess_attempt, coalesce(l.recall_round, 0)::int as recall_round,
         l.recall_due_at, coalesce(l.what_ifs, '{}') as what_ifs, p.finished_at
    from (select $1::int as user_id, $2::int as experiment_id) k
    left join experiment_learning l on l.user_id = k.user_id and l.experiment_id = k.experiment_id
    left join experiment_progress p on p.user_id = k.user_id and p.experiment_id = k.experiment_id`

const toState = (row: StateRow | undefined): LearningState =>
  row
    ? { guessOption: row.guess_option, guessCorrect: row.guess_correct, guessAttempt: row.guess_attempt, whatIfs: row.what_ifs }
    : NO_STATE

/** Round 1 is due a day after the first finish; a stored due date wins (BR-1, and the migration's backfill). */
const recallState = (row: StateRow | undefined): RecallState => {
  if (!row) return { round: 0, dueAt: null }
  const dueAt = row.recall_due_at ?? (row.recall_round === 0 && row.finished_at ? firstDueAt(row.finished_at) : null)
  return { round: row.recall_round, dueAt }
}

async function loadState(db: Db, userId: number, experimentId: number, lock = false): Promise<StateRow | undefined> {
  if (lock) {
    // Make sure the row exists, then lock it, so two tabs can't check one round twice.
    await db.query(
      `insert into experiment_learning (user_id, experiment_id) values ($1, $2) on conflict do nothing`,
      [userId, experimentId],
    )
    await db.query(`select 1 from experiment_learning where user_id = $1 and experiment_id = $2 for update`, [
      userId,
      experimentId,
    ])
  }
  const result = await db.query<StateRow>(STATE_SQL, [userId, experimentId])
  return result.rows[0]
}

/** Runs `fn` in a transaction. */
async function inTransaction<T>(fn: (db: PoolClient) => Promise<T>): Promise<T> {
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

type ExperimentRow = { id: number; learning: ExperimentLearning | null; phenomenon: string }

async function findExperiment(db: Db, slug: string, lang: ContentLang): Promise<ExperimentRow | undefined> {
  const result = await db.query<ExperimentRow>(
    `select e.id, e.learning, ${translated('e', '$2', 'phenomenon')} as phenomenon
       from experiment e where e.slug = $1 and e.status = 'published'`,
    [slug, lang],
  )
  return result.rows[0]
}

// --- Reading ---

/** The detail page's prediction and due recall round (null for a signed-out student). */
export async function getDetailLearning(
  experimentId: number,
  learning: ExperimentLearning | null,
  userId: number | null,
  lang: ContentLang,
): Promise<{ prediction: PredictionView | null; recall: RecallView | null }> {
  if (!learning) return { prediction: null, recall: null }
  const row = userId === null ? undefined : await loadState(pool, userId, experimentId)
  const round = dueRound(recallState(row), clock.now())
  return {
    prediction: predictionView(learning, toState(row), !!row?.finished_at, lang),
    recall: round === null ? null : recallView(learning, round, lang),
  }
}

/** The lab session's state: the guess and the What ifs done. */
export async function getLearningState(db: Db, userId: number, experimentId: number): Promise<LearningState> {
  return toState(await loadState(db, userId, experimentId))
}

/** Which of these experiments have a "Remember it?" round due, for the Practice list. */
export async function recallDueIn(userId: number, experimentIds: number[]): Promise<Set<number>> {
  if (experimentIds.length === 0) return new Set()
  const result = await pool.query<StateRow & { experiment_id: number }>(
    `select p.experiment_id, l.guess_option, l.guess_correct, l.guess_attempt, coalesce(l.recall_round, 0)::int as recall_round,
            l.recall_due_at, coalesce(l.what_ifs, '{}') as what_ifs, p.finished_at
       from experiment_progress p
       join experiment e on e.id = p.experiment_id and e.learning is not null
       left join experiment_learning l on l.user_id = p.user_id and l.experiment_id = p.experiment_id
      where p.user_id = $1 and p.experiment_id = any($2::int[])`,
    [userId, experimentIds],
  )
  const now = clock.now()
  return new Set(result.rows.filter((row) => dueRound(recallState(row), now) !== null).map((row) => row.experiment_id))
}

// --- The guess ---

export type PredictionSave =
  | { kind: 'ok'; result: PredictionResult }
  | { kind: 'not-found' }
  | { kind: 'invalid'; field: 'optionId' | 'attempt'; message: string }

/** Saves the student's guess (the latest wins). `attempt`: the lab attempt it was asked in, if any. */
export async function savePrediction(
  userId: number,
  slug: string,
  optionId: string,
  attempt: number | null,
  lang: ContentLang,
): Promise<PredictionSave> {
  const experiment = await findExperiment(pool, slug, lang)
  if (!experiment?.learning) return { kind: 'not-found' }
  const options = experiment.learning.prediction.options
  const option = options.find((o) => o.id === optionId)
  if (!option) return { kind: 'invalid', field: 'optionId', message: 'Not one of the options' }
  if (attempt !== null) {
    const progress = await pool.query<{ attempt: number }>(
      `select attempt from experiment_progress where user_id = $1 and experiment_id = $2`,
      [userId, experiment.id],
    )
    if (progress.rows[0]?.attempt !== attempt) {
      return { kind: 'invalid', field: 'attempt', message: 'Not the current lab attempt' }
    }
  }
  await pool.query(
    `insert into experiment_learning (user_id, experiment_id, guess_option, guess_correct, guess_attempt, guessed_at)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (user_id, experiment_id) do update
       set guess_option = excluded.guess_option, guess_correct = excluded.guess_correct,
           guess_attempt = excluded.guess_attempt, guessed_at = excluded.guessed_at`,
    [userId, experiment.id, option.id, option.correct, attempt, clock.now()],
  )
  return {
    kind: 'ok',
    result: {
      myGuess: { optionId: option.id, correct: option.correct },
      correctOptionId: correctOption(options)?.id ?? option.id,
      phenomenon: experiment.phenomenon,
    },
  }
}

// --- Remember it? ---

export type RecallCheck =
  | { kind: 'ok'; result: RecallResult }
  | { kind: 'not-found' }
  | { kind: 'not-due' }
  | { kind: 'invalid'; message: string }

/** Checks a due round's answers, moves the rounds on, and gives the stars when every answer is right. */
export async function checkRecall(
  userId: number,
  slug: string,
  round: RecallRound,
  answers: RecallAnswer[],
  lang: ContentLang,
): Promise<RecallCheck> {
  return inTransaction<RecallCheck>(async (db) => {
    const experiment = await findExperiment(db, slug, lang)
    if (!experiment?.learning) return { kind: 'not-found' }
    const questions = experiment.learning.recall
    const given = new Map(answers.map((a) => [a.questionId, a.optionId]))
    if (given.size !== answers.length || answers.length !== questions.length || questions.some((q) => !given.has(q.id))) {
      return { kind: 'invalid', message: 'Answer every question once' }
    }
    if (questions.some((q) => !q.options.some((o) => o.id === given.get(q.id)))) {
      return { kind: 'invalid', message: 'An answer is not one of its question’s options' }
    }

    const now = clock.now()
    const row = await loadState(db, userId, experiment.id, true)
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
    await db.query(
      `update experiment_learning set recall_round = $3, recall_due_at = $4 where user_id = $1 and experiment_id = $2`,
      [userId, experiment.id, round, next],
    )
    const stars = results.every((r) => r.correct) ? await insertRecallAward(db, userId, slug, round, lang) : null
    return { kind: 'ok', result: { results, stars, nextDueAt: next ? next.toISOString() : null } }
  })
}

// --- What if? ---

export type WhatIfRun =
  | { kind: 'ok'; result: WhatIfResult }
  | { kind: 'not-found' }
  | { kind: 'not-finished' }
  | { kind: 'invalid'; field: 'guessOptionId' | 'bench'; message: string }

/**
 * Records a finished What if: checks the bench on the changed rules (it must finish the What if), and saves the guess.
 * Nothing in the attempt changes (FR-7).
 */
export async function runWhatIf(
  userId: number,
  slug: string,
  whatIfId: string,
  guessOptionId: string,
  bench: LabFact[],
  /** The experiment's lab rules (`loadRules` in labPractice.ts, passed in to keep the modules apart). */
  rules: (db: Db, experimentId: number) => Promise<LabRules>,
  lang: ContentLang,
): Promise<WhatIfRun> {
  return inTransaction<WhatIfRun>(async (db) => {
    const experiment = await findExperiment(db, slug, lang)
    const whatIf = experiment?.learning?.what_ifs.find((w) => w.id === whatIfId)
    if (!experiment || !whatIf) return { kind: 'not-found' }
    const option = whatIf.options.find((o) => o.id === guessOptionId)
    if (!option) return { kind: 'invalid', field: 'guessOptionId', message: 'Not one of the options' }

    const row = await loadState(db, userId, experiment.id, true)
    if (!row?.finished_at) return { kind: 'not-finished' }

    const changed = whatIfRules(await rules(db, experiment.id), whatIf)
    const problem = benchProblem(bench, changed)
    if (problem) return { kind: 'invalid', field: 'bench', message: problem }
    if (!whatIfOutcome(bench, changed, whatIf.watch)) {
      return { kind: 'invalid', field: 'bench', message: 'The bench does not finish this What if' }
    }

    await db.query(
      `update experiment_learning
          set what_ifs = what_ifs || jsonb_build_object($3::text, jsonb_build_object('guess', $4::text, 'done_at', $5::timestamptz))
        where user_id = $1 and experiment_id = $2`,
      [userId, experiment.id, whatIf.id, option.id, clock.now()],
    )
    return {
      kind: 'ok',
      result: {
        correct: option.correct,
        correctOptionId: correctOption(whatIf.options)?.id ?? option.id,
        why: localize(whatIf, lang, LEARNING_WHAT_IF_FIELDS).why,
      },
    }
  })
}
