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
import { type CaseCharacter, CHARACTER_FIELDS, type CaseDeviceLink, DEVICE_LINK_FIELDS } from '../content/shapes.js'
import { type ProgressStatus } from '../types/practice.js'
import { caseStudyCoverUrl } from './images.js'
import { localize } from './localize.js'

type CaseStudyRow = {
  id: number
  slug: string
  name: string
  short_description: string
  cover_sha256: string | null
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

export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&')
}

export const translated = (alias: string, lang: string, column: string) =>
  `coalesce(${alias}.translations #>> array[${lang}::text, '${column}'], ${alias}.${column})`

const tr = (lang: string, column: string) => translated('cs', lang, column)

export function buildCaseStudyWhere(filters: CaseStudyFilters) {
  const params: unknown[] = []
  const param = (value: unknown) => {
    params.push(value)
    return `$${params.length}`
  }
  let langParam: string | null = null
  const lang = () => (langParam ??= param(filters.lang))
  const from = `case_study cs`
  const conditions = [`cs.status = 'published'`]

  if (filters.q) {
    const pattern = `'%' || unaccent(${param(escapeLike(filters.q))}) || '%'`
    conditions.push(`(
      unaccent(${tr(lang(), 'name')}) ilike ${pattern}
      or unaccent(${tr(lang(), 'short_description')}) ilike ${pattern}
      or unaccent(${tr(lang(), 'location_name')}) ilike ${pattern}
      or exists (
        select 1 from jsonb_array_elements(cs.devices) qx
        join device qd on qd.slug = qx->>'device'
        where unaccent(${translated('qd', lang(), 'name')}) ilike ${pattern}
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
      select 1 from jsonb_array_elements(cs.devices) fx
      where fx->>'device' = any(${param(filters.devices)}::text[])
    )`)
  }

  return { from, lang, sql: conditions.join('\n    and '), params, param }
}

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
    `select ${summaryColumns(where.lang())}
       from ${where.from}
       left join kit k on k.id = cs.kit_id
       left join case_study_image ci on ci.case_study_id = cs.id and ci.key = 'cover'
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

async function loadDevicesByCase(ids: number[], lang: ContentLang) {
  const deviceResult = await pool.query<CaseStudyDeviceRow>(
    `select cs.id as case_study_id, d.slug, ${translated('d', '$2', 'name')} as name, d.kind,
            (l.link->>'quantity')::int as quantity
       from case_study cs
       cross join lateral jsonb_array_elements(cs.devices) with ordinality as l(link, position)
       join device d on d.slug = l.link->>'device'
      where cs.id = any($1::int[])
      order by cs.id, l.position`,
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
    coverImage: { url: caseStudyCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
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

const summaryColumns = (lang: string) => `cs.id, cs.slug, ${tr(lang, 'name')} as name,
            ${tr(lang, 'short_description')} as short_description,
            ci.sha256 as cover_sha256, ${tr(lang, 'cover_image_alt')} as cover_image_alt,
            ${tr(lang, 'location_name')} as location_name, cs.country_code, cs.domain, cs.age_group,
            cs.difficulty, cs.estimated_minutes,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url`

export async function getPublishedSummaries(
  ids: number[],
  lang: ContentLang,
): Promise<Map<number, CaseStudySummary>> {
  if (ids.length === 0) return new Map()
  const caseResult = await pool.query<CaseStudyRow>(
    `select ${summaryColumns('$2')}
       from case_study cs
       left join kit k on k.id = cs.kit_id
       left join case_study_image ci on ci.case_study_id = cs.id and ci.key = 'cover'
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
  characters: CaseCharacter[]
}

type DetailDeviceRow = {
  slug: string
  name: string
  kind: DeviceKind
  short_description: string
  icon: string | null
  model_url: string | null
  link: CaseDeviceLink
}

export async function getPublishedCaseStudy(
  slug: string,
  lang: ContentLang,
  userId: number | null = null,
): Promise<CaseStudyDetail | null> {
  const caseResult = await pool.query<CaseStudyDetailRow>(
    `select ${summaryColumns('$2')},
            ${tr('$2', 'story_setting')} as story_setting, ${tr('$2', 'story_problem')} as story_problem,
            ${tr('$2', 'story_stakes')} as story_stakes, ${tr('$2', 'real_world_note')} as real_world_note,
            ${tr('$2', 'mission')} as mission, cs.characters,
            (select count(*)::int from case_study_progress p where p.case_study_id = cs.id) as learner_count,
            (select p.status from case_study_progress p
              where p.case_study_id = cs.id and p.user_id = $3) as my_status
       from case_study cs
       left join kit k on k.id = cs.kit_id
       left join case_study_image ci on ci.case_study_id = cs.id and ci.key = 'cover'
      where cs.slug = $1 and cs.status = 'published'`,
    [slug, lang, userId],
  )
  const row = caseResult.rows[0]
  if (!row) return null

  const deviceResult = await pool.query<DetailDeviceRow>(
    `select d.slug, ${translated('d', '$2', 'name')} as name, d.kind,
            ${translated('d', '$2', 'short_description')} as short_description,
            d.icon, d.model_url, l.link
       from case_study cs
       cross join lateral jsonb_array_elements(cs.devices) with ordinality as l(link, position)
       join device d on d.slug = l.link->>'device'
      where cs.id = $1
      order by l.position`,
    [row.id, lang],
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: caseStudyCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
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
    characters: row.characters.map((character) => {
      const c = localize(character, lang, CHARACTER_FIELDS)
      return { name: c.name, role: c.role, description: c.description, avatarUrl: c.avatar_url }
    }),
    devices: deviceResult.rows.map((d) => {
      const link = localize(d.link, lang, DEVICE_LINK_FIELDS)
      return {
        slug: d.slug,
        name: d.name,
        kind: d.kind,
        quantity: link.quantity,
        shortDescription: d.short_description,
        purpose: link.purpose,
        icon: d.icon,
        modelUrl: d.model_url,
      }
    }),
    learnerCount: row.learner_count,
    myStatus: row.my_status,
  }
}
