import { pool } from './pool.js'
import { lessonSummaries } from './aiLessons.js'
import { recallDueIn } from './learning.js'
import { type ContentLang } from '../types/lang.js'
import {
  type PracticeItem,
  type PracticeItemType,
  type PracticeList,
  type ProgressInfo,
  type ProgressStatus,
} from '../types/practice.js'
import { getPublishedSummaries } from './caseStudies.js'
import { getPublishedExperimentSummaries } from './experiments.js'

export const PRACTICE_LIMIT = 100

type ProgressRow = {
  case_study_id: number
  status: ProgressStatus
  started_at: Date
  last_opened_at: Date
  finished_at: Date | null
}

const toInfo = (row: Omit<ProgressRow, 'case_study_id'>): ProgressInfo => ({
  status: row.status,
  startedAt: row.started_at.toISOString(),
  lastOpenedAt: row.last_opened_at.toISOString(),
  finishedAt: row.finished_at ? row.finished_at.toISOString() : null,
})

const PROGRESS_COLUMNS = 'case_study_id, status, started_at, last_opened_at, finished_at'

type ListRow = Omit<ProgressRow, 'case_study_id'> & { type: PracticeItemType; id: number }

/** Case studies, experiments and AI lessons together, most recently opened first (at most 5 queries). */
export async function listProgress(userId: number, lang: ContentLang): Promise<PracticeList> {
  const progress = await pool.query<ListRow>(
    `select * from (
       select 'case_study' as type, p.case_study_id as id, p.status, p.started_at, p.last_opened_at, p.finished_at
         from case_study_progress p
         join case_study cs on cs.id = p.case_study_id and cs.status = 'published'
        where p.user_id = $1
       union all
       select 'experiment', p.experiment_id, p.status, p.started_at, p.last_opened_at, p.finished_at
         from experiment_progress p
         join experiment e on e.id = p.experiment_id and e.status = 'published'
        where p.user_id = $1
       union all
       select 'ai_lesson', p.lesson_id, p.status, p.started_at, p.last_opened_at, p.finished_at
         from ai_lesson_progress p
         join ai_lesson al on al.id = p.lesson_id and al.status = 'published'
        where p.user_id = $1
     ) x
     order by x.last_opened_at desc, x.type, x.id
     limit $2`,
    [userId, PRACTICE_LIMIT],
  )
  const idsOf = (type: PracticeItemType) => progress.rows.filter((r) => r.type === type).map((r) => r.id)
  const [cases, experiments, recallDue, aiLessons] = await Promise.all([
    getPublishedSummaries(idsOf('case_study'), lang),
    getPublishedExperimentSummaries(idsOf('experiment'), lang),
    recallDueIn(userId, idsOf('experiment')),
    lessonSummaries(userId, idsOf('ai_lesson'), lang),
  ])

  const items = progress.rows.flatMap((row): PracticeItem[] => {
    if (row.type === 'ai_lesson') {
      const aiLesson = aiLessons.get(row.id)
      return aiLesson ? [{ ...toInfo(row), type: 'ai_lesson', aiLesson, recallDue: aiLesson.recallDue }] : []
    }
    if (row.type === 'experiment') {
      const experiment = experiments.get(row.id)
      return experiment ? [{ ...toInfo(row), type: 'experiment', experiment, recallDue: recallDue.has(row.id) }] : []
    }
    const caseStudy = cases.get(row.id)
    return caseStudy ? [{ ...toInfo(row), type: 'case_study', caseStudy }] : []
  })
  const finished = items.filter((item) => item.status === 'finished').length
  return { items, counts: { all: items.length, inProgress: items.length - finished, finished } }
}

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
