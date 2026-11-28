import { pool } from './pool.js'
import { type DeviceKind, type DeviceOption } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { hubDeviceKind, translated } from './sql.js'

type DeviceRow = { slug: string; name: string; kind: DeviceKind }

export async function listDevicesInPublishedCases(lang: ContentLang): Promise<DeviceOption[]> {
  const result = await pool.query<DeviceRow>(
    `select d.slug, ${translated('d', '$1', 'name')} as name, ${hubDeviceKind('hc')} as kind
       from hub_device d
       join hub_category hc on hc.id = d.category_id and hc.shelf = 'iot'
      where exists (
        select 1 from case_study cs, jsonb_array_elements(cs.devices) x
        where cs.status = 'published' and x->>'device' = d.slug
      )
      order by 2, d.id`,
    [lang],
  )
  return result.rows.map((row) => ({ slug: row.slug, name: row.name, kind: row.kind }))
}
