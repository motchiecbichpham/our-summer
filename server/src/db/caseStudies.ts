import { pool } from '../db.js'
import {
  type AgeGroup,
  type CaseDomain,
  type CaseStudyFilters,
  type CaseStudyDetail,
  type CaseStudyDevice,
  type CaseStudySummary,
  type ContentLang,
  type DeviceKind,
  type Paginated,
} from '../types/caseStudy.js'
import { type ProgressStatus } from '../types/practice.js'

type CaseStudyRow = {
  id: number
  slug: string
  name: string
  short_description: string
  cover_image_url: string
  cover_image_alt: string
  location_name: string
  country_code: string
  domain: CaseDomain
  age_group: AgeGroup
  difficulty: number
  estimated_minutes: number
  kit_slug: string | null
  kit_name: string | null
  kit_maker: string | null
  kit_url: string | null
}

type CaseStudyDeviceRow = {
  case_study_id: number
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
}

/** Escapes `%`, `_` and `\` so the search text is matched literally by `ilike`. */
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&')
}

/** A translated column with English as the fallback, e.g. `coalesce(t.name, cs.name)`. */
const tr = (column: string) => `coalesce(t.${column}, cs.${column})`

/**
 * The `from` and `where` clauses shared by the count and the page query, so they never disagree.
 * The translation join always runs: for English (or a missing translation) it matches nothing,
 * and `coalesce` falls back to the English columns field by field.
 * Values are always parameters; only placeholders like `$1` go into the SQL text.
 */
export function buildCaseStudyWhere(filters: CaseStudyFilters) {
  const params: unknown[] = []
  const param = (value: unknown) => {
    params.push(value)
    return `$${params.length}`
  }
  const lang = param(filters.lang)
  const from = `case_study cs
       left join case_study_translation t on t.case_study_id = cs.id and t.lang = ${lang}`
  const conditions = [`cs.status = 'published'`]

  if (filters.q) {
    // Search the text the student sees: their language, or English where it isn't translated.
    const pattern = `'%' || unaccent(${param(escapeLike(filters.q))}) || '%'`
    conditions.push(`(
      unaccent(${tr('name')}) ilike ${pattern}
      or unaccent(${tr('short_description')}) ilike ${pattern}
      or unaccent(${tr('location_name')}) ilike ${pattern}
      or exists (
        select 1 from case_study_device qcsd
        join device qd on qd.id = qcsd.device_id
        left join device_translation qdt on qdt.device_id = qd.id and qdt.lang = ${lang}
        where qcsd.case_study_id = cs.id and unaccent(coalesce(qdt.name, qd.name)) ilike ${pattern}
      )
    )`)
  }
  if (filters.ages.length > 0) {
    conditions.push(`cs.age_group = any(${param(filters.ages)}::text[])`)
  }
  if (filters.difficulties.length > 0) {
    conditions.push(`cs.difficulty = any(${param(filters.difficulties)}::int[])`)
  }
  if (filters.devices.length > 0) {
    conditions.push(`exists (
      select 1 from case_study_device fcsd
      join device fd on fd.id = fcsd.device_id
      where fcsd.case_study_id = cs.id and fd.slug = any(${param(filters.devices)}::text[])
    )`)
  }

  return { from, sql: conditions.join('\n    and '), params, param }
}

/**
 * One page of published case studies matching the filters, with their devices,
 * in the requested language (English where a field isn't translated).
 * Uses at most 3 queries: count, page of cases, devices for that page.
 */
export async function listPublishedCaseStudies(
  filters: CaseStudyFilters,
  page: number,
  pageSize: number,
): Promise<Paginated<CaseStudySummary>> {
  const where = buildCaseStudyWhere(filters)
  const countResult = await pool.query<{ total: string }>(
    `select count(*) as total from ${where.from} where ${where.sql}`,
    where.params,
  )
  const total = Number(countResult.rows[0]?.total ?? 0)
  const totalPages = Math.ceil(total / pageSize)
  const offset = (page - 1) * pageSize

  if (offset >= total) {
    return { items: [], page, pageSize, total, totalPages }
  }

  const limitParam = where.param(pageSize)
  const offsetParam = where.param(offset)
  const caseResult = await pool.query<CaseStudyRow>(
    `select ${SUMMARY_COLUMNS}
       from ${where.from}
       left join kit k on k.id = cs.kit_id
      where ${where.sql}
      order by cs.sort_order, cs.id
      limit ${limitParam} offset ${offsetParam}`,
    where.params,
  )

  const devicesByCase = await loadDevicesByCase(
    caseResult.rows.map((row) => row.id),
    filters.lang,
  )
  const items = caseResult.rows.map((row) => toSummary(row, devicesByCase.get(row.id) ?? []))

  return { items, page, pageSize, total, totalPages }
}

/** The devices of several cases, in `lang`, grouped by case id and in display order. One query. */
async function loadDevicesByCase(ids: number[], lang: ContentLang) {
  const deviceResult = await pool.query<CaseStudyDeviceRow>(
    `select csd.case_study_id, d.slug, coalesce(dt.name, d.name) as name, d.kind, csd.quantity
       from case_study_device csd
       join device d on d.id = csd.device_id
       left join device_translation dt on dt.device_id = d.id and dt.lang = $2
      where csd.case_study_id = any($1::int[])
      order by csd.case_study_id, csd.position`,
    [ids, lang],
  )
  const devicesByCase = new Map<number, CaseStudyDevice[]>()
  for (const row of deviceResult.rows) {
    const list = devicesByCase.get(row.case_study_id) ?? []
    list.push({ slug: row.slug, name: row.name, kind: row.kind, quantity: row.quantity })
    devicesByCase.set(row.case_study_id, list)
  }
  return devicesByCase
}

const kitOf = (row: CaseStudyRow) =>
  row.kit_slug && row.kit_name && row.kit_maker
    ? { slug: row.kit_slug, name: row.kit_name, maker: row.kit_maker, url: row.kit_url }
    : null

function toSummary(row: CaseStudyRow, devices: CaseStudyDevice[]): CaseStudySummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: row.cover_image_url, alt: row.cover_image_alt },
    locationName: row.location_name,
    countryCode: row.country_code,
    domain: row.domain,
    ageGroup: row.age_group,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    devices,
    kit: kitOf(row),
  }
}

/** The card columns of a case, translated; `cs` is `case_study` and `t` its translation. */
const SUMMARY_COLUMNS = `cs.id, cs.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            cs.cover_image_url, ${tr('cover_image_alt')} as cover_image_alt,
            ${tr('location_name')} as location_name, cs.country_code, cs.domain, cs.age_group,
            cs.difficulty, cs.estimated_minutes,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url`

/**
 * Card summaries of the published cases among `ids`, in `lang`, keyed by id.
 * Draft or unknown ids are left out. Two queries.
 */
export async function getPublishedSummaries(
  ids: number[],
  lang: ContentLang,
): Promise<Map<number, CaseStudySummary>> {
  if (ids.length === 0) return new Map()
  const caseResult = await pool.query<CaseStudyRow>(
    `select ${SUMMARY_COLUMNS}
       from case_study cs
       left join case_study_translation t on t.case_study_id = cs.id and t.lang = $2
       left join kit k on k.id = cs.kit_id
      where cs.id = any($1::int[]) and cs.status = 'published'`,
    [ids, lang],
  )
  const devicesByCase = await loadDevicesByCase(
    caseResult.rows.map((row) => row.id),
    lang,
  )
  return new Map(
    caseResult.rows.map((row) => [row.id, toSummary(row, devicesByCase.get(row.id) ?? [])]),
  )
}

type CaseStudyDetailRow = CaseStudyRow & {
  story_setting: string
  story_problem: string
  story_stakes: string
  real_world_note: string | null
  mission: string
  learner_count: number
  my_status: ProgressStatus | null
}

type CharacterRow = {
  name: string
  role: string
  description: string | null
  avatar_url: string | null
}

type DetailDeviceRow = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
  short_description: string
  purpose: string | null
  icon: string | null
  model_url: string | null
}

/**
 * One published case study with its story, characters and devices, in `lang`
 * (English where a field isn't translated), plus `userId`'s progress status (null when signed out).
 * Returns null for unknown or draft slugs.
 * Uses at most 3 queries: the case, its characters, its devices.
 */
export async function getPublishedCaseStudy(
  slug: string,
  lang: ContentLang,
  userId: number | null = null,
): Promise<CaseStudyDetail | null> {
  const caseResult = await pool.query<CaseStudyDetailRow>(
    `select cs.id, cs.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            cs.cover_image_url, ${tr('cover_image_alt')} as cover_image_alt,
            ${tr('location_name')} as location_name, cs.country_code, cs.domain, cs.age_group,
            cs.difficulty, cs.estimated_minutes,
            ${tr('story_setting')} as story_setting, ${tr('story_problem')} as story_problem,
            ${tr('story_stakes')} as story_stakes, ${tr('real_world_note')} as real_world_note,
            ${tr('mission')} as mission,
            (select count(*)::int from case_study_progress p where p.case_study_id = cs.id) as learner_count,
            (select p.status from case_study_progress p
              where p.case_study_id = cs.id and p.user_id = $3) as my_status,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url
       from case_study cs
       left join case_study_translation t on t.case_study_id = cs.id and t.lang = $2
       left join kit k on k.id = cs.kit_id
      where cs.slug = $1 and cs.status = 'published'`,
    [slug, lang, userId],
  )
  const row = caseResult.rows[0]
  if (!row) return null

  const characterResult = await pool.query<CharacterRow>(
    `select coalesce(ct.name, c.name) as name, coalesce(ct.role, c.role) as role,
            coalesce(ct.description, c.description) as description, c.avatar_url
       from case_study_character c
       left join case_study_character_translation ct on ct.character_id = c.id and ct.lang = $2
      where c.case_study_id = $1
      order by c.position, c.id`,
    [row.id, lang],
  )

  const deviceResult = await pool.query<DetailDeviceRow>(
    `select d.slug, coalesce(dt.name, d.name) as name, d.kind, csd.quantity,
            coalesce(dt.short_description, d.short_description) as short_description,
            coalesce(pt.purpose, csd.purpose) as purpose, d.icon, d.model_url
       from case_study_device csd
       join device d on d.id = csd.device_id
       left join device_translation dt on dt.device_id = d.id and dt.lang = $2
       left join case_study_device_translation pt
         on pt.case_study_id = csd.case_study_id and pt.device_id = csd.device_id and pt.lang = $2
      where csd.case_study_id = $1
      order by csd.position`,
    [row.id, lang],
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: row.cover_image_url, alt: row.cover_image_alt },
    locationName: row.location_name,
    countryCode: row.country_code,
    domain: row.domain,
    ageGroup: row.age_group,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    kit: kitOf(row),
    story: {
      setting: row.story_setting,
      problem: row.story_problem,
      stakes: row.story_stakes,
      realWorldNote: row.real_world_note,
    },
    mission: row.mission,
    characters: characterResult.rows.map((c) => ({
      name: c.name,
      role: c.role,
      description: c.description,
      avatarUrl: c.avatar_url,
    })),
    devices: deviceResult.rows.map((d) => ({
      slug: d.slug,
      name: d.name,
      kind: d.kind,
      quantity: d.quantity,
      shortDescription: d.short_description,
      purpose: d.purpose,
      icon: d.icon,
      modelUrl: d.model_url,
    })),
    learnerCount: row.learner_count,
    myStatus: row.my_status,
  }
}
