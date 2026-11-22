// Reads what the coach may know about a case, and the student's coach setting. See docs/specs/practice-coach.md.
import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type Fact, type FactAction } from '../types/simulation.js'

export type CoachDevice = { slug: string; name: string; shortDescription: string; purpose: string | null }

/** Public case content, in the student's language with the English fallback. No student data. */
export type CoachCase = {
  name: string
  mission: string
  storySetting: string
  characters: { name: string; role: string }[]
  devices: CoachDevice[]
  goal: Fact[]
}

export type CoachCaseResult =
  | { kind: 'ok'; caseStudy: CoachCase; attempt: number; coachEnabled: boolean }
  | { kind: 'not-found' }
  | { kind: 'not-started' }

type CaseRow = {
  id: number
  name: string
  mission: string
  story_setting: string
  attempt: number | null
  coach_enabled: boolean
}

type GoalRow = {
  action: FactAction
  subject_device: string
  subject_instance: number
  subject_anchor: string | null
  target_device: string | null
  target_instance: number | null
  target_anchor: string | null
}

/** Four queries: case and progress, characters, devices, goal facts. */
export async function getCoachCase(userId: number, slug: string, lang: ContentLang): Promise<CoachCaseResult> {
  const caseResult = await pool.query<CaseRow>(
    `select cs.id, coalesce(t.name, cs.name) as name, coalesce(t.mission, cs.mission) as mission,
            coalesce(t.story_setting, cs.story_setting) as story_setting,
            p.attempt, u.coach_enabled
       from case_study cs
       left join case_study_translation t on t.case_study_id = cs.id and t.lang = $2
       join app_user u on u.id = $3
       left join case_study_progress p on p.case_study_id = cs.id and p.user_id = u.id
      where cs.slug = $1 and cs.status = 'published'`,
    [slug, lang, userId],
  )
  const row = caseResult.rows[0]
  if (!row) return { kind: 'not-found' }
  if (row.attempt === null) return { kind: 'not-started' }

  const [characters, devices, goal] = await Promise.all([
    pool.query<{ name: string; role: string }>(
      `select coalesce(t.name, c.name) as name, coalesce(t.role, c.role) as role
         from case_study_character c
         left join case_study_character_translation t on t.character_id = c.id and t.lang = $2
        where c.case_study_id = $1
        order by c.position`,
      [row.id, lang],
    ),
    pool.query<{ slug: string; name: string; short_description: string; purpose: string | null }>(
      `select d.slug, coalesce(dt.name, d.name) as name,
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
    ),
    pool.query<GoalRow>(
      `select f.action, sd.slug as subject_device, f.subject_instance, f.subject_anchor,
              coalesce(td.slug, f.target_scenery) as target_device, f.target_instance, f.target_anchor
         from practice_fact f
         join device sd on sd.id = f.subject_device_id
         left join device td on td.id = f.target_device_id
        where f.case_study_id = $1 and f.role = 'goal'
        order by f.id`,
      [row.id],
    ),
  ])

  return {
    kind: 'ok',
    attempt: row.attempt,
    coachEnabled: row.coach_enabled,
    caseStudy: {
      name: row.name,
      mission: row.mission,
      storySetting: row.story_setting,
      characters: characters.rows,
      devices: devices.rows.map((d) => ({
        slug: d.slug,
        name: d.name,
        shortDescription: d.short_description,
        purpose: d.purpose,
      })),
      goal: goal.rows.map((g) => ({
        action: g.action,
        subject: { device: g.subject_device, instance: g.subject_instance, anchor: g.subject_anchor },
        ...(g.target_device
          ? { target: { device: g.target_device, instance: g.target_instance ?? 1, anchor: g.target_anchor } }
          : {}),
      })),
    },
  }
}

/** Turns the coach on or off for a student. */
export async function setCoachEnabled(userId: number, enabled: boolean): Promise<boolean> {
  const result = await pool.query<{ coach_enabled: boolean }>(
    'update app_user set coach_enabled = $2 where id = $1 returning coach_enabled',
    [userId, enabled],
  )
  return result.rows[0]?.coach_enabled ?? enabled
}
