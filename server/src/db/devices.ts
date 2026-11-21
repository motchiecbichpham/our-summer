import { pool } from '../db.js'
import { type ContentLang, type DeviceKind, type DeviceOption } from '../types/caseStudy.js'

type DeviceRow = { slug: string; name: string; kind: DeviceKind }

/** Devices used by at least one published case study, named and sorted A–Z in `lang`. One query. */
export async function listDevicesInPublishedCases(lang: ContentLang): Promise<DeviceOption[]> {
  const result = await pool.query<DeviceRow>(
    `select d.slug, coalesce(dt.name, d.name) as name, d.kind
       from device d
       left join device_translation dt on dt.device_id = d.id and dt.lang = $1
      where exists (
        select 1 from case_study_device csd
        join case_study cs on cs.id = csd.case_study_id
        where csd.device_id = d.id and cs.status = 'published'
      )
      order by 2, d.id`,
    [lang],
  )
  return result.rows.map((row) => ({ slug: row.slug, name: row.name, kind: row.kind }))
}
