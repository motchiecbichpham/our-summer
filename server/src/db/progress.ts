import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type PracticeList, type ProgressInfo, type ProgressStatus } from '../types/practice.js'
import { getPublishedSummaries } from './caseStudies.js'

/** The most cases the Practice list returns. Far more than the catalogue holds. */
export const PRACTICE_LIMIT = 100

type ProgressRow = {
  case_study_id: number
  status: ProgressStatus
  started_at: Date
  last_opened_at: Date
  finished_at: Date | null
}

const toInfo = (row: ProgressRow): ProgressInfo => ({
  status: row.status,
  startedAt: row.started_at.toISOString(),
  lastOpenedAt: row.last_opened_at.toISOString(),
  finishedAt: row.finished_at ? row.finished_at.toISOString() : null,
})

const PROGRESS_COLUMNS = 'case_study_id, status, started_at, last_opened_at, finished_at'

/**
 * The student's started cases, newest `last_opened_at` first, in `lang`.
 * Cases that are now drafts are left out of the items and the counts. Three queries.
 */
export async function listProgress(userId: number, lang: ContentLang): Promise<PracticeList> {
  const progress = await pool.query<ProgressRow>(
    `select p.case_study_id, p.status, p.started_at, p.last_opened_at, p.finished_at
       from case_study_progress p
       join case_study cs on cs.id = p.case_study_id and cs.status = 'published'
      where p.user_id = $1
      order by p.last_opened_at desc, p.case_study_id
      limit $2`,
    [userId, PRACTICE_LIMIT],
  )
  const summaries = await getPublishedSummaries(
    progress.rows.map((row) => row.case_study_id),
    lang,
  )

  const items = progress.rows.flatMap((row) => {
    // A case unpublished between the two queries is skipped.
    const caseStudy = summaries.get(row.case_study_id)
    return caseStudy ? [{ ...toInfo(row), caseStudy }] : []
  })
  const finished = items.filter((item) => item.status === 'finished').length
  return { items, counts: { all: items.length, inProgress: items.length - finished, finished } }
}

/**
 * Records that the student opened a published case's practice: creates the row as `in_progress`,
 * or only moves `last_opened_at`. Returns null for an unknown or draft slug. One query.
 */
export async function startCase(userId: number, slug: string): Promise<ProgressInfo | null> {
  const result = await pool.query<ProgressRow>(
    `insert into case_study_progress (user_id, case_study_id, status)
     select $1, cs.id, 'in_progress' from case_study cs where cs.slug = $2 and cs.status = 'published'
     on conflict (user_id, case_study_id) do update set last_opened_at = now()
     returning ${PROGRESS_COLUMNS}`,
    [userId, slug],
  )
  return result.rows[0] ? toInfo(result.rows[0]) : null
}

/**
 * Marks a published case as finished (keeping the first `finished_at`), creating the row if needed.
 * Returns null for an unknown or draft slug. One query.
 */
export async function finishCase(userId: number, slug: string): Promise<ProgressInfo | null> {
  const result = await pool.query<ProgressRow>(
    `insert into case_study_progress (user_id, case_study_id, status, finished_at)
     select $1, cs.id, 'finished', now() from case_study cs where cs.slug = $2 and cs.status = 'published'
     on conflict (user_id, case_study_id) do update
       set status = 'finished',
           finished_at = coalesce(case_study_progress.finished_at, now()),
           last_opened_at = now()
     returning ${PROGRESS_COLUMNS}`,
    [userId, slug],
  )
  return result.rows[0] ? toInfo(result.rows[0]) : null
}
