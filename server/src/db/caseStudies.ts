import { pool } from '../db.js'
import {
  type AgeGroup,
  type CaseDomain,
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
}

type CaseStudyDeviceRow = {
  case_study_id: number
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
}

/**
 * One page of published case studies with their devices.
 * Uses at most 3 queries: count, page of cases, devices for that page.
 */
export async function listPublishedCaseStudies(
  page: number,
  pageSize: number,
): Promise<Paginated<CaseStudySummary>> {
  const countResult = await pool.query<{ total: string }>(
    `select count(*) as total from case_study where status = 'published'`,
  )
  const total = Number(countResult.rows[0]?.total ?? 0)
  const totalPages = Math.ceil(total / pageSize)
  const offset = (page - 1) * pageSize

  if (offset >= total) {
    return { items: [], page, pageSize, total, totalPages }
  }

  const caseResult = await pool.query<CaseStudyRow>(
    `select id, slug, name, short_description, cover_image_url, cover_image_alt,
            location_name, country_code, domain, age_group, difficulty, estimated_minutes
       from case_study
      where status = 'published'
      order by sort_order, id
      limit $1 offset $2`,
    [pageSize, offset],
  )

  const ids = caseResult.rows.map((row) => row.id)
  const deviceResult = await pool.query<CaseStudyDeviceRow>(
    `select csd.case_study_id, d.slug, d.name, d.kind, csd.quantity
       from case_study_device csd
       join device d on d.id = csd.device_id
      where csd.case_study_id = any($1::int[])
      order by csd.case_study_id, csd.position`,
    [ids],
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
    }),
  )

  return { items, page, pageSize, total, totalPages }
}
