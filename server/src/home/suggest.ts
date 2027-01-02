import { pool } from '../db/pool.js'
import { caseStudyCoverUrl, experimentCoverUrl } from '../db/images.js'
import { translated } from '../db/sql.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type HomeSuggestion } from '../types/home.js'
import { type ContentLang } from '../types/lang.js'
import { type Candidate, pickSuggestion } from './pick.js'

type CandidateRow = {
  kind: Candidate['kind']
  slug: string
  title: string
  cover_sha256: string | null
  difficulty: Candidate['difficulty']
  estimated_minutes: number
  needs_adult: boolean
  age_group: AgeGroup
  status: Candidate['status']
}

/** Every published case study, and every published experiment with a lab (the others can't be finished), with this student's status. */
async function loadCandidates(userId: number, lang: ContentLang): Promise<Candidate[]> {
  const { rows } = await pool.query<CandidateRow>(
    `select 'case-study' as kind, cs.slug, ${translated('cs', '$2', 'name')} as title,
            cs.cover_image_sha256 as cover_sha256,
            cs.difficulty, cs.estimated_minutes, false as needs_adult, cs.age_group,
            coalesce(p.status, 'not_started') as status
       from case_study cs
       left join case_study_progress p on p.case_study_id = cs.id and p.user_id = $1
      where cs.status = 'published'
     union all
     select 'experiment', e.slug, ${translated('e', '$2', 'name')},
            e.cover_image_sha256,
            e.difficulty, e.estimated_minutes, e.needs_adult, e.age_group,
            coalesce(p.status, 'not_started')
       from experiment e
       left join experiment_progress p on p.experiment_id = e.id and p.user_id = $1
      where e.status = 'published' and jsonb_array_length(e.practice->'goal') > 0`,
    [userId, lang],
  )
  return rows.map((row) => ({
    kind: row.kind,
    slug: row.slug,
    title: row.title,
    // The sha256 is generated from the cover, so it's null exactly when there is none.
    coverImageUrl: row.cover_sha256
      ? (row.kind === 'experiment' ? experimentCoverUrl : caseStudyCoverUrl)(row.slug, row.cover_sha256)
      : null,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    needsAdult: row.needs_adult,
    ageGroup: row.age_group,
    status: row.status,
  }))
}

/** The one item Home suggests to this student (docs/specs/home-onboarding.md, "Picking the suggestion"). */
export async function suggest(userId: number, ageGroup: AgeGroup, lang: ContentLang): Promise<HomeSuggestion | null> {
  return pickSuggestion(await loadCandidates(userId, lang), ageGroup)
}
