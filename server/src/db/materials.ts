import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type MaterialKind, type MaterialOption } from '../types/experiment.js'
import { translated } from './caseStudies.js'

type MaterialRow = { slug: string; name: string; kind: MaterialKind }

export async function listMaterialsInPublishedExperiments(lang: ContentLang): Promise<MaterialOption[]> {
  const result = await pool.query<MaterialRow>(
    `select m.slug, ${translated('m', '$1', 'name')} as name, m.kind
       from material m
      where exists (
        select 1 from experiment e, jsonb_array_elements(e.materials) x
        where e.status = 'published' and x->>'material' = m.slug
      )
      order by 2, m.id`,
    [lang],
  )
  return result.rows.map((row) => ({ slug: row.slug, name: row.name, kind: row.kind }))
}
