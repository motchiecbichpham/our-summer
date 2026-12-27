import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import { type CaseDeviceLink, type CasePractice, DEVICE_LINK_FIELDS } from '../content/shapes.js'
import { errorFacts, isDone } from '../simulation/check.js'
import { type DeviceKind } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { type StarResult } from '../types/stars.js'
import { type ProgressStatus } from '../types/practice.js'
import { type Fact, type PracticeSession, type SessionProgress } from '../types/simulation.js'
import { CASE_HUB_DEVICES, hubDeviceKind, translated } from './sql.js'
import { localize } from './localize.js'
import { insertAwards } from './stars.js'
import { recordStudyTime } from './studyTime.js'
import { cappedSeconds, clock } from '../practice/tick.js'

export { cappedSeconds, clock, TICK_SLACK_SECONDS } from '../practice/tick.js'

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
  finished_at: Date | null
}

const PROGRESS_COLUMNS = `p.status, p.attempt, p.board, p.board_version, p.active_seconds, p.last_tick_at,
  p.mistakes, p.best_seconds, p.attempt_finished_at, p.finished_at`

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

async function loadCaseDevicesAndFacts(db: Pick<PoolClient, 'query'>, caseStudyId: number) {
  const result = await db.query<{ devices: CaseDeviceLink[]; practice: CasePractice }>(
    'select devices, practice from case_study where id = $1',
    [caseStudyId],
  )
  const row = result.rows[0]
  return { devices: row?.devices ?? [], start: row?.practice.start ?? [], goal: row?.practice.goal ?? [] }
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
  practice: CasePractice
  kit_slug: string | null
  kit_name: string | null
  kit_maker: string | null
  kit_url: string | null
}

type SessionDeviceRow = {
  slug: string
  name: string
  kind: DeviceKind
  short_description: string
  link: CaseDeviceLink
}

export async function getSession(userId: number, slug: string, lang: ContentLang): Promise<SessionResult> {
  const caseResult = await pool.query<SessionCaseRow>(
    `select cs.id, cs.slug, ${translated('cs', '$2', 'name')} as name, ${translated('cs', '$2', 'mission')} as mission,
            cs.estimated_minutes, cs.output_image_url,
            ${translated('cs', '$2', 'output_image_alt')} as output_image_alt, cs.practice,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url
       from case_study cs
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
    `select d.slug, ${translated('d', '$2', 'name')} as name, ${hubDeviceKind('hc')} as kind,
            ${translated('d', '$2', 'role')} as short_description, l.link
       from ${CASE_HUB_DEVICES}
      where cs.id = $1
      order by l.position`,
    [row.id, lang],
  )
  const { start, goal } = row.practice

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
      devices: deviceResult.rows.map((d) => {
        const link = localize(d.link, lang, DEVICE_LINK_FIELDS)
        return {
          slug: d.slug,
          name: d.name,
          kind: d.kind,
          quantity: link.quantity,
          shortDescription: d.short_description,
          purpose: link.purpose,
        }
      }),
      start,
      goal,
      progress: toProgress(progress),
      coachEnabled: progress.coach_enabled,
    },
  }
}

export type ProgressResult = { kind: 'ok'; progress: SessionProgress } | { kind: 'not-found' } | { kind: 'not-started' }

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

export async function addTime(userId: number, slug: string, seconds: number): Promise<ProgressResult> {
  return withProgress(userId, slug, async (db, caseStudyId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok' as const, progress: toProgress(row) }
    const now = clock.now()
    const added = cappedSeconds(seconds, row.last_tick_at, now)
    const updated = await db.query<ProgressRow>(
      `update case_study_progress p
          set active_seconds = p.active_seconds + $3, last_tick_at = $4
        where p.user_id = $1 and p.case_study_id = $2
        returning ${PROGRESS_COLUMNS}`,
      [userId, caseStudyId, added, now],
    )
    await recordStudyTime(db, userId, added, now)
    return { kind: 'ok' as const, progress: toProgress(updated.rows[0] as ProgressRow) }
  })
}

export type BoardInput = { boardVersion: number; board: Fact[]; seconds: number; mistakes: number }

export type SaveBoardResult =
  | { kind: 'ok'; progress: SessionProgress; done: boolean; stars?: StarResult }
  | { kind: 'conflict'; progress: SessionProgress }
  | { kind: 'invalid'; error: string }
  | { kind: 'not-found' }
  | { kind: 'not-started' }

export async function saveBoard(
  userId: number,
  slug: string,
  input: BoardInput,
  lang: ContentLang = 'en',
): Promise<SaveBoardResult> {
  return withProgress<SaveBoardResult>(userId, slug, async (db, caseStudyId, row) => {
    if (row.attempt_finished_at) return { kind: 'ok', progress: toProgress(row), done: true }
    if (row.board_version !== input.boardVersion) return { kind: 'conflict', progress: toProgress(row) }

    const { devices, start, goal } = await loadCaseDevicesAndFacts(db, caseStudyId)
    const quantity = new Map(devices.map((d) => [d.device, d.quantity]))
    const scenery = new Set(
      [...start, ...goal].flatMap((f) => [f.subject, ...(f.target ? [f.target] : [])].filter((e) => !quantity.has(e.device)).map((e) => e.device)),
    )
    for (const fact of input.board) {
      const subjectMax = quantity.get(fact.subject.device) ?? (scenery.has(fact.subject.device) ? 1 : undefined)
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

    // A wrong join never fits on the board (hands-on spec), so a board can only hold start and goal facts.
    if (errorFacts(input.board, start, goal).length > 0) {
      return { kind: 'invalid', error: 'A fact is not part of this build' }
    }

    const now = clock.now()
    const added = cappedSeconds(input.seconds, row.last_tick_at, now)
    const seconds = row.active_seconds + added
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
    await recordStudyTime(db, userId, added, now)
    const progress = updated.rows[0] as ProgressRow
    if (!done) return { kind: 'ok', progress: toProgress(progress), done }
    // This save finished the attempt: award its stars in the same transaction (docs/specs/achievements.md).
    const stars = await insertAwards(
      db,
      userId,
      {
        kind: 'case',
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
