import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import {
  type ExperimentLearning,
  type ExperimentPractice,
  type MaterialLab,
  MATERIAL_LAB_FIELDS,
  TEXT_ITEM_FIELDS,
  type TextItem,
} from '../content/shapes.js'
import { labLearningView } from '../learning/views.js'
import { getLearningState } from './learning.js'
import { benchErrors, benchProblem, isDone, labFactKey } from '../lab/check.js'
import { cappedSeconds, clock } from '../practice/tick.js'
import { type MaterialKind } from '../types/experiment.js'
import { type ContentLang } from '../types/lang.js'
import { type StarResult } from '../types/stars.js'
import {
  type LabFact,
  type LabItem,
  type LabProgress,
  type LabRules,
  type LabSession,
} from '../types/labPractice.js'
import { type ProgressInfo, type ProgressStatus } from '../types/practice.js'
import { experimentCoverUrl } from './images.js'
import { localize } from './localize.js'
import { insertAwards } from './stars.js'
import { recordStudyTime } from './studyTime.js'
import { translated } from './sql.js'

type ProgressRow = {
  status: ProgressStatus
  attempt: number
  bench: LabFact[] | null
  bench_version: number
  active_seconds: number
  last_tick_at: Date | null
  mistakes: number
  best_seconds: number | null
  attempt_finished_at: Date | null
  finished_at: Date | null
}

const PROGRESS_COLUMNS = `p.status, p.attempt, p.bench, p.bench_version, p.active_seconds, p.last_tick_at,
  p.mistakes, p.best_seconds, p.attempt_finished_at, p.finished_at`

const toProgress = (row: ProgressRow): LabProgress => ({
  status: row.status,
  attempt: row.attempt,
  bench: row.bench,
  benchVersion: row.bench_version,
  activeSeconds: row.active_seconds,
  mistakes: row.mistakes,
  bestSeconds: row.best_seconds,
  attemptFinishedAt: row.attempt_finished_at ? row.attempt_finished_at.toISOString() : null,
})

// --- Start and finish (one upsert each, as for cases) ---

type InfoRow = { status: ProgressStatus; started_at: Date; last_opened_at: Date; finished_at: Date | null }

const toInfo = (row: InfoRow): ProgressInfo => ({
  status: row.status,
  startedAt: row.started_at.toISOString(),
  lastOpenedAt: row.last_opened_at.toISOString(),
  finishedAt: row.finished_at ? row.finished_at.toISOString() : null,
})

const INFO_COLUMNS = 'status, started_at, last_opened_at, finished_at'

export async function startExperiment(userId: number, slug: string): Promise<ProgressInfo | null> {
  const result = await pool.query<InfoRow>(
    `insert into experiment_progress (user_id, experiment_id, status)
     select $1, e.id, 'in_progress' from experiment e where e.slug = $2 and e.status = 'published'
     on conflict (user_id, experiment_id) do update set last_opened_at = now()
     returning ${INFO_COLUMNS}`,
    [userId, slug],
  )
  return result.rows[0] ? toInfo(result.rows[0]) : null
}

export async function finishExperiment(userId: number, slug: string): Promise<ProgressInfo | null> {
  const result = await pool.query<InfoRow>(
    `insert into experiment_progress (user_id, experiment_id, status, finished_at)
     select $1, e.id, 'finished', now() from experiment e where e.slug = $2 and e.status = 'published'
     on conflict (user_id, experiment_id) do update
       set status = 'finished',
           finished_at = coalesce(experiment_progress.finished_at, now()),
           last_opened_at = now()
     returning ${INFO_COLUMNS}`,
    [userId, slug],
  )
  return result.rows[0] ? toInfo(result.rows[0]) : null
}

// --- Rules ---

type ItemRow = {
  slug: string
  name: string
  kind: MaterialKind
  lab: MaterialLab | null
  link: ExperimentPractice['items'][number]
}

function toItem(row: ItemRow, start: LabFact[], lang: ContentLang): LabItem | null {
  const lab = row.lab
  if (!lab) return null
  return {
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    roles: lab.roles,
    form: lab.form ?? null,
    unit: lab.unit ?? null,
    measure: lab.measure ?? null,
    capacity: lab.capacity ?? null,
    colourToken: lab.colour_token ?? null,
    hubDevice: lab.hub_device,
    description: localize(lab, lang, MATERIAL_LAB_FIELDS).description,
    quantity: row.link.quantity,
    startsOn: start.some((f) => f.action === 'place' && f.subject.item === row.slug) ? 'table' : 'shelf',
  }
}

function toRules(practice: ExperimentPractice, items: LabItem[]): LabRules {
  return {
    items: items.map(({ slug, roles, capacity, colourToken, quantity }) => ({ slug, roles, capacity, colourToken, quantity })),
    start: practice.start,
    goal: practice.goal.map((g) => ({
      step: g.step,
      action: g.action,
      subject: g.subject,
      target: g.target,
      instance: g.instance ?? null,
      minUnits: g.min_units ?? null,
      maxUnits: g.max_units ?? null,
    })),
    reactions: practice.reactions.map((r) => ({
      effect: r.effect,
      isGoal: r.is_goal,
      inputs: r.inputs.map((i) => ({ item: i.material, minUnits: i.min_units })),
      colourToken: r.colour_token ?? null,
    })),
  }
}

const ITEMS_SQL = (lang: string) => `
  select m.slug, ${translated('m', lang, 'name')} as name, m.kind, m.lab, x.link
    from experiment e
    cross join lateral jsonb_array_elements(e.practice->'items') with ordinality as x(link, position)
    join material m on m.slug = x.link->>'material'
   where e.id = $1
   order by x.position`

export async function loadRules(db: Pick<PoolClient, 'query'>, experimentId: number): Promise<LabRules> {
  const practice = await db.query<{ practice: ExperimentPractice }>('select practice from experiment where id = $1', [
    experimentId,
  ])
  const p = practice.rows[0]?.practice ?? { items: [], start: [], goal: [], reactions: [] }
  const items = await db.query<ItemRow>(ITEMS_SQL(`'en'`), [experimentId])
  return toRules(p, items.rows.flatMap((row) => toItem(row, p.start, 'en') ?? []))
}

// --- Session ---

export type LabSessionResult = { kind: 'ok'; session: LabSession } | { kind: 'not-found' } | { kind: 'not-started' }

type SessionRow = {
  id: number
  slug: string
  name: string
  short_description: string
  phenomenon: string
  estimated_minutes: number
  needs_adult: boolean
  cover_sha256: string | null
  cover_image_alt: string
  steps: TextItem[]
  safety: TextItem[]
  practice: ExperimentPractice
  learning: ExperimentLearning | null
}

const positioned = (items: TextItem[], lang: ContentLang) =>
  items.map((item, i) => ({ position: i + 1, text: localize(item, lang, TEXT_ITEM_FIELDS).text }))

export async function getLabSession(userId: number, slug: string, lang: ContentLang): Promise<LabSessionResult> {
  const tr = (column: string) => translated('e', '$2', column)
  const result = await pool.query<SessionRow>(
    `select e.id, e.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            ${tr('phenomenon')} as phenomenon, e.estimated_minutes, e.needs_adult,
            e.cover_image_sha256 as cover_sha256, ${tr('cover_image_alt')} as cover_image_alt, e.steps, e.safety, e.practice,
            e.learning
       from experiment e
      where e.slug = $1 and e.status = 'published'`,
    [slug, lang],
  )
  const row = result.rows[0]
  if (!row) return { kind: 'not-found' }

  const progress = await pool.query<ProgressRow & { coach_enabled: boolean }>(
    `select ${PROGRESS_COLUMNS}, u.coach_enabled
       from experiment_progress p join app_user u on u.id = p.user_id
      where p.user_id = $1 and p.experiment_id = $2`,
    [userId, row.id],
  )
  const progressRow = progress.rows[0]
  if (!progressRow) return { kind: 'not-started' }

  const itemRows = await pool.query<ItemRow>(ITEMS_SQL('$2'), [row.id, lang])
  const items = itemRows.rows.flatMap((r) => toItem(r, row.practice.start, lang) ?? [])
  const rules = toRules(row.practice, items)
  const learning = labLearningView(row.learning, await getLearningState(pool, userId, row.id), lang)

  return {
    kind: 'ok',
    session: {
      experiment: {
        slug: row.slug,
        name: row.name,
        shortDescription: row.short_description,
        phenomenon: row.phenomenon,
        estimatedMinutes: row.estimated_minutes,
        needsAdult: row.needs_adult,
        coverImage: { url: experimentCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
      },
      steps: positioned(row.steps, lang),
      safety: positioned(row.safety, lang),
      items,
      start: rules.start,
      goal: rules.goal,
      reactions: rules.reactions,
      progress: toProgress(progressRow),
      coachEnabled: progressRow.coach_enabled,
      learning,
    },
  }
}

// --- Saves ---

export type LabProgressResult = { kind: 'ok'; progress: LabProgress } | { kind: 'not-found' } | { kind: 'not-started' }

async function withProgress<T>(
  userId: number,
  slug: string,
  fn: (db: PoolClient, experimentId: number, row: ProgressRow) => Promise<T>,
): Promise<T | { kind: 'not-found' } | { kind: 'not-started' }> {
  const db = await pool.connect()
  try {
    await db.query('begin')
    const found = await db.query<{ id: number }>(`select id from experiment where slug = $1 and status = 'published'`, [
      slug,
    ])
    const experimentId = found.rows[0]?.id
    if (experimentId === undefined) {
      await db.query('rollback')
      return { kind: 'not-found' }
    }
    const progress = await db.query<ProgressRow>(
      `select ${PROGRESS_COLUMNS} from experiment_progress p
        where p.user_id = $1 and p.experiment_id = $2 for update`,
      [userId, experimentId],
    )
    const row = progress.rows[0]
    if (!row) {
      await db.query('rollback')
      return { kind: 'not-started' }
    }
    const result = await fn(db, experimentId, row)
    await db.query('commit')
    return result
  } catch (err) {
    await db.query('rollback').catch(() => {})
    throw err
  } finally {
    db.release()
  }
}

export async function addLabTime(userId: number, slug: string, seconds: number): Promise<LabProgressResult> {
  return withProgress(userId, slug, async (db, experimentId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok' as const, progress: toProgress(row) }
    const now = clock.now()
    const added = cappedSeconds(seconds, row.last_tick_at, now)
    const updated = await db.query<ProgressRow>(
      `update experiment_progress p
          set active_seconds = p.active_seconds + $3, last_tick_at = $4
        where p.user_id = $1 and p.experiment_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, experimentId, added, now],
    )
    await recordStudyTime(db, userId, added, now)
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}

export type BenchInput = { benchVersion: number; bench: LabFact[]; seconds: number }

export type SaveBenchResult =
  | { kind: 'ok'; progress: LabProgress; done: boolean; stars?: StarResult }
  | { kind: 'conflict'; progress: LabProgress }
  | { kind: 'invalid'; error: string }
  | { kind: 'not-found' }
  | { kind: 'not-started' }

/** Error facts in `bench` that `before` didn't have: each is one mistake. */
export function newMistakes(before: LabFact[], bench: LabFact[], rules: Pick<LabRules, 'goal'>): number {
  const had = new Set(benchErrors(before, rules).map((e) => labFactKey(e.fact)))
  return benchErrors(bench, rules).filter((e) => !had.has(labFactKey(e.fact))).length
}

export async function saveBench(
  userId: number,
  slug: string,
  input: BenchInput,
  lang: ContentLang = 'en',
): Promise<SaveBenchResult> {
  return withProgress<SaveBenchResult>(userId, slug, async (db, experimentId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok', progress: toProgress(row), done: true }
    if (row.bench_version !== input.benchVersion) return { kind: 'conflict', progress: toProgress(row) }

    const rules = await loadRules(db, experimentId)
    const problem = benchProblem(input.bench, rules)
    if (problem) return { kind: 'invalid', error: problem }

    const mistakes = newMistakes(row.bench ?? rules.start, input.bench, rules)
    const done = isDone(input.bench, rules)
    const now = clock.now()
    const added = cappedSeconds(input.seconds, row.last_tick_at, now)
    const seconds = row.active_seconds + added
    const updated = await db.query<ProgressRow>(
      `update experiment_progress p
          set bench = $3::jsonb,
              bench_version = p.bench_version + 1,
              active_seconds = $4::int,
              last_tick_at = $5::timestamptz,
              mistakes = p.mistakes + $6::int,
              last_opened_at = $5::timestamptz,
              attempt_finished_at = case when $7::boolean then $5::timestamptz end,
              best_seconds = case when $7::boolean then least(coalesce(p.best_seconds, $4::int), $4::int)
                                  else p.best_seconds end,
              status = case when $7::boolean then 'finished' else p.status end,
              finished_at = case when $7::boolean then coalesce(p.finished_at, $5::timestamptz) else p.finished_at end
        where p.user_id = $1 and p.experiment_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, experimentId, JSON.stringify(input.bench), seconds, now, mistakes, done],
    )
    await recordStudyTime(db, userId, added, now)
    const progress = updated.rows[0] as ProgressRow
    if (!done) return { kind: 'ok', progress: toProgress(progress), done }
    // This save finished the attempt: award its stars in the same transaction (docs/specs/achievements.md).
    const stars = await insertAwards(
      db,
      userId,
      {
        kind: 'experiment',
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

export async function restartLab(userId: number, slug: string): Promise<LabProgressResult> {
  return withProgress(userId, slug, async (db, experimentId) => {
    const updated = await db.query<ProgressRow>(
      `update experiment_progress p
          set attempt = p.attempt + 1, bench = null, bench_version = p.bench_version + 1,
              active_seconds = 0, mistakes = 0, last_tick_at = null, attempt_finished_at = null,
              last_opened_at = now()
        where p.user_id = $1 and p.experiment_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, experimentId],
    )
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}
