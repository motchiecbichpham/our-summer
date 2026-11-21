import { pool } from '../db.js'
import {
  type AgeGroup,
  type CaseDomain,
  type CaseStudyFilters,
  type CaseStudyDevice,
  type CaseStudySummary,
  type DeviceKind,
  type Paginated,
} from '../types/caseStudy.js'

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
    `select cs.id, cs.slug, ${tr('name')} as name, ${tr('short_description')} as short_description,
            cs.cover_image_url, ${tr('cover_image_alt')} as cover_image_alt,
            ${tr('location_name')} as location_name, cs.country_code, cs.domain, cs.age_group,
            cs.difficulty, cs.estimated_minutes,
            k.slug as kit_slug, k.name as kit_name, k.maker as kit_maker, k.url as kit_url
       from ${where.from}
       left join kit k on k.id = cs.kit_id
      where ${where.sql}
      order by cs.sort_order, cs.id
      limit ${limitParam} offset ${offsetParam}`,
    where.params,
  )

  const ids = caseResult.rows.map((row) => row.id)
  const deviceResult = await pool.query<CaseStudyDeviceRow>(
    `select csd.case_study_id, d.slug, coalesce(dt.name, d.name) as name, d.kind, csd.quantity
       from case_study_device csd
       join device d on d.id = csd.device_id
       left join device_translation dt on dt.device_id = d.id and dt.lang = $2
      where csd.case_study_id = any($1::int[])
      order by csd.case_study_id, csd.position`,
    [ids, filters.lang],
  )

  const devicesByCase = new Map<number, CaseStudyDevice[]>()
  for (const row of deviceResult.rows) {
    const list = devicesByCase.get(row.case_study_id) ?? []
    list.push({ slug: row.slug, name: row.name, kind: row.kind, quantity: row.quantity })
    devicesByCase.set(row.case_study_id, list)
  }

  const items = caseResult.rows.map(
    (row): CaseStudySummary => ({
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
      devices: devicesByCase.get(row.id) ?? [],
      kit:
        row.kit_slug && row.kit_name && row.kit_maker
          ? { slug: row.kit_slug, name: row.kit_name, maker: row.kit_maker, url: row.kit_url }
          : null,
    }),
  )

  return { items, page, pageSize, total, totalPages }
}
