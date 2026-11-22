import { type CaseCharacter, type CaseDeviceLink, CHARACTER_FIELDS, DEVICE_LINK_FIELDS } from '../content/shapes.js'
import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type Fact } from '../types/simulation.js'
import { translated } from './caseStudies.js'
import { localize } from './localize.js'

export type CoachDevice = { slug: string; name: string; shortDescription: string; purpose: string | null }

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
  characters: CaseCharacter[]
  goal: Fact[]
}

export async function getCoachCase(userId: number, slug: string, lang: ContentLang): Promise<CoachCaseResult> {
  const caseResult = await pool.query<CaseRow>(
    `select cs.id, ${translated('cs', '$2', 'name')} as name, ${translated('cs', '$2', 'mission')} as mission,
            ${translated('cs', '$2', 'story_setting')} as story_setting,
            p.attempt, u.coach_enabled, cs.characters, cs.practice->'goal' as goal
       from case_study cs
       join app_user u on u.id = $3
       left join case_study_progress p on p.case_study_id = cs.id and p.user_id = u.id
      where cs.slug = $1 and cs.status = 'published'`,
    [slug, lang, userId],
  )
  const row = caseResult.rows[0]
  if (!row) return { kind: 'not-found' }
  if (row.attempt === null) return { kind: 'not-started' }

  const devices = await pool.query<{ slug: string; name: string; short_description: string; link: CaseDeviceLink }>(
    `select d.slug, ${translated('d', '$2', 'name')} as name,
            ${translated('d', '$2', 'short_description')} as short_description, l.link
       from case_study cs
       cross join lateral jsonb_array_elements(cs.devices) with ordinality as l(link, position)
       join device d on d.slug = l.link->>'device'
      where cs.id = $1
      order by l.position`,
    [row.id, lang],
  )

  return {
    kind: 'ok',
    attempt: row.attempt,
    coachEnabled: row.coach_enabled,
    caseStudy: {
      name: row.name,
      mission: row.mission,
      storySetting: row.story_setting,
      characters: row.characters.map((character) => {
        const c = localize(character, lang, CHARACTER_FIELDS)
        return { name: c.name, role: c.role }
      }),
      devices: devices.rows.map((d) => ({
        slug: d.slug,
        name: d.name,
        shortDescription: d.short_description,
        purpose: localize(d.link, lang, DEVICE_LINK_FIELDS).purpose,
      })),
      goal: row.goal,
    },
  }
}

export async function setCoachEnabled(userId: number, enabled: boolean): Promise<boolean> {
  const result = await pool.query<{ coach_enabled: boolean }>(
    'update app_user set coach_enabled = $2 where id = $1 returning coach_enabled',
    [userId, enabled],
  )
  return result.rows[0]?.coach_enabled ?? enabled
}
