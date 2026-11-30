// hub_device_draft: the Device Hub objects an admin is designing with the 3d-object agent, and the Confirm that
// moves one into hub_device. The rules (who may do what, when) live in server/src/hubAgent/drafts.ts.
import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import { type HubShelf } from '../types/deviceHub.js'
import { MATERIAL_VIEWS } from '../types/experiment.js'
import {
  type HubDraft,
  type HubDraftFailure,
  type HubDraftResult,
  type HubDraftRound,
  type HubDraftStatus,
  type HubDraftSummary,
  type HubDraftShelf,
} from '../types/hubDraft.js'
import { hubImageVersion } from './images.js'

type DraftRow = {
  id: string
  shelf: HubDraftShelf
  request_name: string
  request_description: string
  status: HubDraftStatus
  failure: HubDraftFailure | null
  session_id: string | null
  slug: string | null
  result: HubDraftResult | null
  error: string | null
  rounds: HubDraftRound[]
  created_by: number
  created_at: Date
  updated_at: Date
  model_md5: string | null
}

/** A draft as stored, with the session the runner resumes (never sent to the client). */
export type StoredDraft = HubDraft & { sessionId: string | null; createdBy: number }

const COLUMNS = `id, shelf, request_name, request_description, status, failure, session_id, slug, result, error, rounds,
  created_by, created_at, updated_at, md5((result->'model')::text) as model_md5`

export const hubDraftImageUrl = (id: string, view: string, modelMd5: string) =>
  `/api/admin/hub-drafts/${id}/images/${view}?v=${hubImageVersion(modelMd5).slice(0, 12)}`

function toDraft(row: DraftRow): StoredDraft {
  const md5 = row.model_md5
  return {
    id: row.id,
    shelf: row.shelf,
    name: row.request_name,
    description: row.request_description,
    status: row.status,
    failure: row.failure,
    slug: row.slug,
    result: row.result,
    error: row.error,
    rounds: row.rounds,
    images: md5 ? MATERIAL_VIEWS.map((view) => ({ view, url: hubDraftImageUrl(row.id, view, md5) })) : [],
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    sessionId: row.session_id,
    createdBy: row.created_by,
  }
}

/** Thrown when a write would start a second design run (the one-running index). */
export class DraftBusyError extends Error {
  constructor() {
    super('A design is already running')
  }
}

const isUniqueViolation = (err: unknown, index: string) =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === '23505' &&
  (err as { constraint?: unknown }).constraint === index

async function busyGuard<T>(write: () => Promise<T>): Promise<T> {
  try {
    return await write()
  } catch (err) {
    if (isUniqueViolation(err, 'hub_device_draft_one_running')) throw new DraftBusyError()
    throw err
  }
}

export async function isDesignRunning(): Promise<boolean> {
  const result = await pool.query(`select 1 from hub_device_draft where status = 'designing' limit 1`)
  return result.rowCount !== 0
}

export async function insertDraft(input: {
  shelf: HubDraftShelf
  name: string
  description: string
  createdBy: number
}): Promise<StoredDraft> {
  return busyGuard(async () => {
    const result = await pool.query<DraftRow>(
      `insert into hub_device_draft (shelf, request_name, request_description, created_by)
       values ($1, $2, $3, $4) returning ${COLUMNS}`,
      [input.shelf, input.name, input.description, input.createdBy],
    )
    return toDraft(result.rows[0] as DraftRow)
  })
}

export async function getDraft(id: string, createdBy?: number): Promise<StoredDraft | null> {
  const result = await pool.query<DraftRow>(
    `select ${COLUMNS} from hub_device_draft where id = $1 and ($2::integer is null or created_by = $2)`,
    [id, createdBy ?? null],
  )
  const row = result.rows[0]
  return row ? toDraft(row) : null
}

export async function listOpenDrafts(createdBy: number): Promise<HubDraftSummary[]> {
  const result = await pool.query<DraftRow>(
    `select ${COLUMNS} from hub_device_draft
      where created_by = $1 and status in ('designing', 'ready', 'failed')
      order by created_at desc, id`,
    [createdBy],
  )
  return result.rows.map((row) => {
    const { id, shelf, name, status, updatedAt } = toDraft(row)
    return { id, shelf, name, status, updatedAt }
  })
}

/**
 * Starts a new round on a draft that is in one of `from`: sets it designing and, for a comment, appends it to the
 * rounds. Null when the draft is no longer in one of `from`.
 */
export async function startDraftRound(
  id: string,
  from: readonly HubDraftStatus[],
  comment: string | null,
): Promise<StoredDraft | null> {
  return busyGuard(async () => {
    const round: HubDraftRound[] = comment === null ? [] : [{ comment, at: new Date().toISOString() }]
    const result = await pool.query<DraftRow>(
      `update hub_device_draft
          set status = 'designing', failure = null, error = null, rounds = rounds || $3::jsonb
        where id = $1 and status = any($2::text[])
        returning ${COLUMNS}`,
      [id, from, JSON.stringify(round)],
    )
    const row = result.rows[0]
    return row ? toDraft(row) : null
  })
}

export async function setDraftSession(id: string, sessionId: string): Promise<void> {
  await pool.query(`update hub_device_draft set session_id = $2 where id = $1 and session_id is distinct from $2`, [
    id,
    sessionId,
  ])
}

/** Null when another open draft already holds the slug. */
export async function finishDraftReady(id: string, result: HubDraftResult): Promise<StoredDraft | null> {
  try {
    const updated = await pool.query<DraftRow>(
      `update hub_device_draft set status = 'ready', slug = $2, result = $3::jsonb, failure = null, error = null
        where id = $1 and status = 'designing'
        returning ${COLUMNS}`,
      [id, result.slug, JSON.stringify(result)],
    )
    const row = updated.rows[0]
    return row ? toDraft(row) : getDraft(id)
  } catch (err) {
    if (isUniqueViolation(err, 'hub_device_draft_slug_key')) return null
    throw err
  }
}

export async function finishDraftFailed(id: string, failure: HubDraftFailure, error: string): Promise<StoredDraft | null> {
  const result = await pool.query<DraftRow>(
    `update hub_device_draft set status = 'failed', failure = $2, error = $3
      where id = $1 and status = 'designing'
      returning ${COLUMNS}`,
    [id, failure, error],
  )
  const row = result.rows[0]
  return row ? toDraft(row) : getDraft(id)
}

/** Fails every draft still designing: on server start, a run that was going is lost. Returns how many. */
export async function failInterruptedDrafts(error: string): Promise<number> {
  const result = await pool.query(
    `update hub_device_draft set status = 'failed', failure = 'run', error = $1 where status = 'designing'`,
    [error],
  )
  return result.rowCount ?? 0
}

/** Null when the draft is no longer in one of `from`. */
export async function discardDraft(id: string, from: readonly HubDraftStatus[]): Promise<StoredDraft | null> {
  const result = await pool.query<DraftRow>(
    `update hub_device_draft set status = 'discarded' where id = $1 and status = any($2::text[]) returning ${COLUMNS}`,
    [id, from],
  )
  const row = result.rows[0]
  return row ? toDraft(row) : null
}

export async function setDraftError(id: string, error: string | null): Promise<void> {
  await pool.query(`update hub_device_draft set error = $2 where id = $1`, [id, error])
}

export async function hubSlugExists(slug: string): Promise<boolean> {
  const result = await pool.query(`select 1 from hub_device where slug = $1`, [slug])
  return result.rowCount !== 0
}

/** The hub_category slugs on a shelf. */
export async function shelfCategories(shelf: HubShelf, client: PoolClient | typeof pool = pool): Promise<Set<string>> {
  const result = await client.query<{ slug: string }>(`select slug from hub_category where shelf = $1`, [shelf])
  return new Set(result.rows.map((r) => r.slug))
}

export type ConfirmCheck = (result: HubDraftResult, categories: ReadonlySet<string>) => string[]

export type ConfirmOutcome =
  | { ok: true; slug: string }
  | { ok: false; status: 404 | 409 | 422; error: string; problems?: string[] }

/**
 * Inserts a ready draft into hub_device after the shelf's last item and marks it confirmed, in one transaction.
 * `check` runs the content rules on the row; any problem rolls back.
 */
export async function confirmDraft(id: string, createdBy: number, check: ConfirmCheck): Promise<ConfirmOutcome> {
  const client = await pool.connect()
  try {
    await client.query('begin')
    const locked = await client.query<DraftRow>(
      `select ${COLUMNS} from hub_device_draft where id = $1 and created_by = $2 for update`,
      [id, createdBy],
    )
    const row = locked.rows[0]
    const fail = async (outcome: Extract<ConfirmOutcome, { ok: false }>) => {
      await client.query('rollback')
      return outcome
    }
    if (!row) return await fail({ ok: false, status: 404, error: 'Not found' })
    const result = row.result
    if (row.status !== 'ready' || !result) {
      return await fail({ ok: false, status: 409, error: 'Only a ready draft can be confirmed' })
    }
    // Serialise Confirms on the hub so two can't take the same sort_order or slug.
    await client.query(`lock table hub_device in share row exclusive mode`)
    const taken = await client.query(`select 1 from hub_device where slug = $1`, [result.slug])
    if (taken.rowCount) {
      return await fail({ ok: false, status: 409, error: `The slug ${result.slug} is already on the Hub` })
    }
    const problems = check(result, await shelfCategories(result.shelf, client))
    if (problems.length) return await fail({ ok: false, status: 422, error: 'The design breaks the content rules', problems })

    const inserted = await client.query(
      `insert into hub_device (slug, category_id, sort_order, name, role, modelled_on, model, translations)
       select $1, c.id,
         coalesce((select max(d.sort_order) from hub_device d join hub_category dc on dc.id = d.category_id
           where dc.shelf = c.shelf), 0) + 1,
         $4, $5, $6, $7::jsonb, $8::jsonb
         from hub_category c
        where c.slug = $2 and c.shelf = $3`,
      [
        result.slug,
        result.category,
        result.shelf,
        result.name,
        result.role,
        result.modelledOn,
        JSON.stringify(result.model),
        JSON.stringify(result.translations),
      ],
    )
    if (inserted.rowCount !== 1) {
      return await fail({ ok: false, status: 422, error: `No category ${result.category} on the ${result.shelf} shelf` })
    }
    await client.query(`update hub_device_draft set status = 'confirmed', error = null where id = $1`, [id])
    await client.query('commit')
    return { ok: true, slug: result.slug }
  } catch (err) {
    await client.query('rollback').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

/** md5 of a draft model, as Postgres computes md5(model::text) for the image version. */
export const draftModelMd5 = async (id: string): Promise<{ model: HubDraftResult['model']; md5: string } | null> => {
  const result = await pool.query<{ model: HubDraftResult['model']; md5: string }>(
    `select result->'model' as model, md5((result->'model')::text) as md5
       from hub_device_draft where id = $1 and result is not null`,
    [id],
  )
  return result.rows[0] ?? null
}
