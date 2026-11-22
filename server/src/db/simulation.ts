import { type PoolClient } from 'pg'
import { pool } from '../db.js'
import { isDone } from '../simulation/check.js'
import { type ContentLang, type DeviceKind } from '../types/caseStudy.js'
import { type ProgressStatus } from '../types/practice.js'
import { type Fact, type FactAction, type PracticeSession, type SessionProgress } from '../types/simulation.js'

/** The server clock. Tests replace `now` to check the wall-clock cap on added time. */
export const clock = { now: () => new Date() }

/** Slack on the wall-clock cap, for network delays between two saves. */
export const TICK_SLACK_SECONDS = 2

type ProgressRow = {
  status: ProgressStatus
  attempt: number
  board: Fact[] | null
  board_version: number
  active_seconds: number
  last_tick_at: Date | null
  mistakes: number
  best_seconds: number | null
  attempt_finished_at: Date | null
}

const PROGRESS_COLUMNS = `p.status, p.attempt, p.board, p.board_version, p.active_seconds, p.last_tick_at,
  p.mistakes, p.best_seconds, p.attempt_finished_at`

const toProgress = (row: ProgressRow): SessionProgress => ({
  status: row.status,
  attempt: row.attempt,
  board: row.board,
  boardVersion: row.board_version,
  activeSeconds: row.active_seconds,
  mistakes: row.mistakes,
  bestSeconds: row.best_seconds,
  attemptFinishedAt: row.attempt_finished_at ? row.attempt_finished_at.toISOString() : null,
})

/** The seconds a save may add: what the client counted, but never more than the wall-clock time since the last save. */
export function cappedSeconds(sent: number, lastTickAt: Date | null, now: Date): number {
  if (!lastTickAt) return sent
  const wall = Math.max(0, Math.floor((now.getTime() - lastTickAt.getTime()) / 1000))
  return Math.min(sent, wall + TICK_SLACK_SECONDS)
}

type FactRow = {
  role: 'start' | 'goal'
  action: FactAction
  subject_device: string
  subject_instance: number
  subject_anchor: string | null
  target_device: string | null
  target_instance: number | null
  target_anchor: string | null
}

const toFact = (row: FactRow): Fact => ({
  action: row.action,
  subject: { device: row.subject_device, instance: row.subject_instance, anchor: row.subject_anchor },
  ...(row.target_device
    ? { target: { device: row.target_device, instance: row.target_instance ?? 1, anchor: row.target_anchor } }
    : {}),
})

/** The start and goal facts of a case. One query. */
async function loadFacts(db: Pick<PoolClient, 'query'>, caseStudyId: number) {
  const result = await db.query<FactRow>(
    `select f.role, f.action, sd.slug as subject_device, f.subject_instance, f.subject_anchor,
            coalesce(td.slug, f.target_scenery) as target_device, f.target_instance, f.target_anchor
       from practice_fact f
       join device sd on sd.id = f.subject_device_id
       left join device td on td.id = f.target_device_id
      where f.case_study_id = $1
      order by f.id`,
    [caseStudyId],
  )
  return {
    start: result.rows.filter((r) => r.role === 'start').map(toFact),
    goal: result.rows.filter((r) => r.role === 'goal').map(toFact),
  }
}

export type SessionResult = { kind: 'ok'; session: PracticeSession } | { kind: 'not-found' } | { kind: 'not-started' }

type SessionCaseRow = {
  id: number
  slug: string
  name: string
  mission: string
  estimated_minutes: number
  output_image_url: string | null
  output_image_alt: string | null
  kit_slug: string | null
  kit_name: string | null
  kit_maker: string | null
  kit_url: string | null
}

type SessionDeviceRow = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
  short_description: string
  purpose: string | null
}

/**
 * Everything the simulation page needs, in `lang` with the English fallback.
 * At most 4 queries: case and kit, progress, devices, facts.
 */
export async function getSession(userId: number, slug: string, lang: ContentLang): Promise<SessionResult> {
  const caseResult = await pool.query<SessionCaseRow>(
    `select cs.id, cs.slug, coalesce(t.name, cs.name) as name, coalesce(t.mission, cs.mission) as mission,
            cs.estimated_minutes, cs.output_image_url,
            coalesce(t.output_image_alt, cs.output_image_alt) as output_image_alt,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url
       from case_study cs
       left join case_study_translation t on t.case_study_id = cs.id and t.lang = $2
       left join kit k on k.id = cs.kit_id
      where cs.slug = $1 and cs.status = 'published'`,
    [slug, lang],
  )
  const row = caseResult.rows[0]
  if (!row) return { kind: 'not-found' }

  const progressResult = await pool.query<ProgressRow & { coach_enabled: boolean }>(
    `select ${PROGRESS_COLUMNS}, u.coach_enabled
       from case_study_progress p join app_user u on u.id = p.user_id
      where p.user_id = $1 and p.case_study_id = $2`,
    [userId, row.id],
  )
  const progress = progressResult.rows[0]
  if (!progress) return { kind: 'not-started' }

  const deviceResult = await pool.query<SessionDeviceRow>(
    `select d.slug, coalesce(dt.name, d.name) as name, d.kind, csd.quantity,
            coalesce(dt.short_description, d.short_description) as short_description,
            coalesce(pt.purpose, csd.purpose) as purpose
       from case_study_device csd
       join device d on d.id = csd.device_id
       left join device_translation dt on dt.device_id = d.id and dt.lang = $2
       left join case_study_device_translation pt
         on pt.case_study_id = csd.case_study_id and pt.device_id = csd.device_id and pt.lang = $2
      where csd.case_study_id = $1
      order by csd.position`,
    [row.id, lang],
  )
  const { start, goal } = await loadFacts(pool, row.id)

  return {
    kind: 'ok',
    session: {
      caseStudy: {
        slug: row.slug,
        name: row.name,
        mission: row.mission,
        estimatedMinutes: row.estimated_minutes,
        kit:
          row.kit_slug && row.kit_name && row.kit_maker
            ? { slug: row.kit_slug, name: row.kit_name, maker: row.kit_maker, url: row.kit_url }
            : null,
        outputImage:
          row.output_image_url && row.output_image_alt ? { url: row.output_image_url, alt: row.output_image_alt } : null,
      },
      devices: deviceResult.rows.map((d) => ({
        slug: d.slug,
        name: d.name,
        kind: d.kind,
        quantity: d.quantity,
        shortDescription: d.short_description,
        purpose: d.purpose,
      })),
      start,
      goal,
      progress: toProgress(progress),
      coachEnabled: progress.coach_enabled,
    },
  }
}

export type ProgressResult = { kind: 'ok'; progress: SessionProgress } | { kind: 'not-found' } | { kind: 'not-started' }

/** Runs `fn` in a transaction with the student's progress row locked. */
async function withProgress<T>(
  userId: number,
  slug: string,
  fn: (db: PoolClient, caseStudyId: number, row: ProgressRow) => Promise<T>,
): Promise<T | { kind: 'not-found' } | { kind: 'not-started' }> {
  const db = await pool.connect()
  try {
    await db.query('begin')
    const caseResult = await db.query<{ id: number }>(
      `select id from case_study where slug = $1 and status = 'published'`,
      [slug],
    )
    const caseStudyId = caseResult.rows[0]?.id
    if (caseStudyId === undefined) {
      await db.query('rollback')
      return { kind: 'not-found' }
    }
    const progress = await db.query<ProgressRow>(
      `select ${PROGRESS_COLUMNS} from case_study_progress p
        where p.user_id = $1 and p.case_study_id = $2 for update`,
      [userId, caseStudyId],
    )
    const row = progress.rows[0]
    if (!row) {
      await db.query('rollback')
      return { kind: 'not-started' }
    }
    const result = await fn(db, caseStudyId, row)
    await db.query('commit')
    return result
  } catch (err) {
    await db.query('rollback').catch(() => {})
    throw err
  } finally {
    db.release()
  }
}

/** Adds active time, with the wall-clock cap. Nothing is added once the attempt is finished. Two to three queries. */
export async function addTime(userId: number, slug: string, seconds: number): Promise<ProgressResult> {
  return withProgress(userId, slug, async (db, caseStudyId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok' as const, progress: toProgress(row) }
    const now = clock.now()
    const updated = await db.query<ProgressRow>(
      `update case_study_progress p
          set active_seconds = p.active_seconds + $3, last_tick_at = $4
        where p.user_id = $1 and p.case_study_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, caseStudyId, cappedSeconds(seconds, row.last_tick_at, now), now],
    )
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}

export type BoardInput = { boardVersion: number; board: Fact[]; seconds: number; mistakes: number }

export type SaveBoardResult =
  | { kind: 'ok'; progress: SessionProgress; done: boolean }
  | { kind: 'conflict'; progress: SessionProgress }
  | { kind: 'invalid'; error: string }
  | { kind: 'not-found' }
  | { kind: 'not-started' }

/**
 * Saves the board after an action, adds the time (capped) and the mistakes, and finishes the attempt
 * when the board is done. A stale `boardVersion` is a conflict.
 */
export async function saveBoard(userId: number, slug: string, input: BoardInput): Promise<SaveBoardResult> {
  return withProgress<SaveBoardResult>(userId, slug, async (db, caseStudyId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok', progress: toProgress(row), done: true }
    if (row.board_version !== input.boardVersion) return { kind: 'conflict', progress: toProgress(row) }

    const devices = await db.query<{ slug: string; quantity: number }>(
      `select d.slug, csd.quantity from case_study_device csd join device d on d.id = csd.device_id
        where csd.case_study_id = $1`,
      [caseStudyId],
    )
    const quantity = new Map(devices.rows.map((d) => [d.slug, d.quantity]))
    const { start, goal } = await loadFacts(db, caseStudyId)
    // Scenery parts (like the module panel) are only targets, and only those named by the case's facts.
    const scenery = new Set(
      [...start, ...goal].flatMap((f) => (f.target && !quantity.has(f.target.device) ? [f.target.device] : [])),
    )
    for (const fact of input.board) {
      const subjectMax = quantity.get(fact.subject.device)
      if (subjectMax === undefined || fact.subject.instance > subjectMax) {
        return { kind: 'invalid', error: `Unknown device: ${fact.subject.device}` }
      }
      if (fact.target) {
        const targetMax = quantity.get(fact.target.device) ?? (scenery.has(fact.target.device) ? 1 : undefined)
        if (targetMax === undefined || fact.target.instance > targetMax) {
          return { kind: 'invalid', error: `Unknown device: ${fact.target.device}` }
        }
      }
    }

    const now = clock.now()
    const seconds = row.active_seconds + cappedSeconds(input.seconds, row.last_tick_at, now)
    const done = isDone(input.board, start, goal)
    const updated = await db.query<ProgressRow>(
      `update case_study_progress p
          set board = $3::jsonb,
              board_version = p.board_version + 1,
              active_seconds = $4::int,
              last_tick_at = $5::timestamptz,
              mistakes = p.mistakes + $6::int,
              last_opened_at = $5::timestamptz,
              attempt_finished_at = case when $7::boolean then $5::timestamptz end,
              best_seconds = case when $7::boolean then least(coalesce(p.best_seconds, $4::int), $4::int)
                                  else p.best_seconds end,
              status = case when $7::boolean then 'finished' else p.status end,
              finished_at = case when $7::boolean then coalesce(p.finished_at, $5::timestamptz) else p.finished_at end
        where p.user_id = $1 and p.case_study_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, caseStudyId, JSON.stringify(input.board), seconds, now, input.mistakes, done],
    )
    return { kind: 'ok', progress: toProgress(updated.rows[0] as ProgressRow), done }
  })
}

/** Starts a new attempt. Keeps `status`, `finished_at` and `best_seconds`. */
export async function restartAttempt(userId: number, slug: string): Promise<ProgressResult> {
  return withProgress(userId, slug, async (db, caseStudyId) => {
    const updated = await db.query<ProgressRow>(
      `update case_study_progress p
          set attempt = p.attempt + 1, board = null, board_version = p.board_version + 1,
              active_seconds = 0, mistakes = 0, last_tick_at = null, attempt_finished_at = null,
              last_opened_at = now()
        where p.user_id = $1 and p.case_study_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, caseStudyId],
    )
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}
