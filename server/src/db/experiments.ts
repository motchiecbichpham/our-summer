import { pool } from '../db.js'
import { type AgeGroup, type Paginated } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import {
  type ExperimentDetail,
  type ExperimentDetailMaterial,
  type ExperimentFilters,
  type ExperimentMaterial,
  type ExperimentProgressStatus,
  type ExperimentSummary,
  type ExperimentTopic,
  MATERIAL_VIEWS,
  type MaterialImage,
  type MaterialKind,
  type MaterialView,
} from '../types/experiment.js'
import { type ExperimentMaterialLink, MATERIAL_LINK_FIELDS, TEXT_ITEM_FIELDS, type TextItem } from '../content/shapes.js'
import { escapeLike, translated } from './sql.js'
import { experimentCoverUrl, materialImageUrl } from './images.js'
import { localize } from './localize.js'

type ExperimentRow = {
  id: number
  slug: string
  name: string
  short_description: string
  cover_sha256: string | null
  cover_image_alt: string
  topic: ExperimentTopic
  age_group: AgeGroup
  difficulty: number
  estimated_minutes: number
  step_count: number
}

type ExperimentMaterialRow = {
  experiment_id: number
  slug: string
  name: string
  kind: MaterialKind
}

const tr = (lang: string, column: string) => translated('e', lang, column)

export function buildExperimentWhere(filters: ExperimentFilters) {
  const params: unknown[] = []
  const param = (value: unknown) => {
    params.push(value)
    return `$${params.length}`
  }
  let langParam: string | null = null
  const lang = () => (langParam ??= param(filters.lang))
  const from = `experiment e`
  const conditions = [`e.status = 'published'`]

  if (filters.q) {
    const pattern = `'%' || unaccent(${param(escapeLike(filters.q))}) || '%'`
    conditions.push(`(
      unaccent(${tr(lang(), 'name')}) ilike ${pattern}
      or unaccent(${tr(lang(), 'short_description')}) ilike ${pattern}
      or exists (
        select 1 from jsonb_array_elements(e.materials) qx
        join material qm on qm.slug = qx->>'material'
        where unaccent(${translated('qm', lang(), 'name')}) ilike ${pattern}
      )
    )`)
  }
  if (filters.ages.length > 0) {
    conditions.push(`e.age_group = any(${param(filters.ages)}::text[])`)
  }
  if (filters.difficulties.length > 0) {
    conditions.push(`e.difficulty = any(${param(filters.difficulties)}::int[])`)
  }
  if (filters.materials.length > 0) {
    conditions.push(`exists (
      select 1 from jsonb_array_elements(e.materials) fx
      where fx->>'material' = any(${param(filters.materials)}::text[])
    )`)
  }

  return { from, lang, sql: conditions.join('\n    and '), params, param }
}

export async function listPublishedExperiments(
  filters: ExperimentFilters,
  page: number,
  pageSize: number,
): Promise<Paginated<ExperimentSummary>> {
  const where = buildExperimentWhere(filters)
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
  const result = await pool.query<ExperimentRow>(
    `select e.id, e.slug, ${tr(where.lang(), 'name')} as name,
            ${tr(where.lang(), 'short_description')} as short_description,
            ci.sha256 as cover_sha256, ${tr(where.lang(), 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes,
            jsonb_array_length(e.steps) as step_count
       from ${where.from}
       left join experiment_image ci on ci.experiment_id = e.id and ci.key = 'cover'
      where ${where.sql}
      order by e.sort_order, e.id
      limit ${limitParam} offset ${offsetParam}`,
    where.params,
  )

  const materialsByExperiment = await loadMaterials(
    result.rows.map((row) => row.id),
    filters.lang,
  )
  const items = result.rows.map((row) => toSummary(row, materialsByExperiment.get(row.id) ?? []))
  return { items, page, pageSize, total, totalPages }
}

/** Published experiment summaries by id (for the Practice list). */
export async function getPublishedExperimentSummaries(
  ids: number[],
  lang: ContentLang,
): Promise<Map<number, ExperimentSummary>> {
  if (ids.length === 0) return new Map()
  const result = await pool.query<ExperimentRow>(
    `select e.id, e.slug, ${tr('$2', 'name')} as name, ${tr('$2', 'short_description')} as short_description,
            ci.sha256 as cover_sha256, ${tr('$2', 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes, jsonb_array_length(e.steps) as step_count
       from experiment e
       left join experiment_image ci on ci.experiment_id = e.id and ci.key = 'cover'
      where e.id = any($1::int[]) and e.status = 'published'`,
    [ids, lang],
  )
  const materials = await loadMaterials(
    result.rows.map((row) => row.id),
    lang,
  )
  return new Map(result.rows.map((row) => [row.id, toSummary(row, materials.get(row.id) ?? [])]))
}

async function loadMaterials(ids: number[], lang: ContentLang) {
  const result = await pool.query<ExperimentMaterialRow>(
    `select e.id as experiment_id, m.slug, ${translated('m', '$2', 'name')} as name, m.kind
       from experiment e
       cross join lateral jsonb_array_elements(e.materials) with ordinality as l(link, position)
       join material m on m.slug = l.link->>'material'
      where e.id = any($1::int[])
      order by e.id, l.position`,
    [ids, lang],
  )
  const byExperiment = new Map<number, ExperimentMaterial[]>()
  for (const row of result.rows) {
    const list = byExperiment.get(row.experiment_id) ?? []
    list.push({ slug: row.slug, name: row.name, kind: row.kind })
    byExperiment.set(row.experiment_id, list)
  }
  return byExperiment
}

function toSummary(row: ExperimentRow, materials: ExperimentMaterial[]): ExperimentSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: experimentCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
    topic: row.topic,
    ageGroup: row.age_group,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    stepCount: row.step_count,
    materials,
  }
}

type ExperimentDetailRow = Omit<ExperimentRow, 'step_count'> & {
  learner_count: number
  my_status: ExperimentProgressStatus | null
  phenomenon: string
  needs_adult: boolean
  steps: TextItem[]
  safety: TextItem[]
}

type DetailMaterialRow = {
  slug: string
  name: string
  kind: MaterialKind
  link: ExperimentMaterialLink
  images: { view: MaterialView; sha256: string }[]
}

const positioned = (items: TextItem[], lang: ContentLang) =>
  items.map((item, i) => ({ position: i + 1, text: localize(item, lang, TEXT_ITEM_FIELDS).text }))

export async function getPublishedExperiment(
  slug: string,
  lang: ContentLang,
  userId: number | null = null,
): Promise<ExperimentDetail | null> {
  const result = await pool.query<ExperimentDetailRow>(
    `select e.id, e.slug, ${tr('$2', 'name')} as name, ${tr('$2', 'short_description')} as short_description,
            ci.sha256 as cover_sha256, ${tr('$2', 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes,
            ${tr('$2', 'phenomenon')} as phenomenon, e.needs_adult, e.steps, e.safety,
            (select count(*)::int from experiment_progress p where p.experiment_id = e.id) as learner_count,
            (select p.status from experiment_progress p where p.experiment_id = e.id and p.user_id = $3) as my_status
       from experiment e
       left join experiment_image ci on ci.experiment_id = e.id and ci.key = 'cover'
      where e.slug = $1 and e.status = 'published'`,
    [slug, lang, userId],
  )
  const row = result.rows[0]
  if (!row) return null

  const materials = await pool.query<DetailMaterialRow>(
    `select m.slug, ${translated('m', '$2', 'name')} as name, m.kind, l.link,
            coalesce(
              (select json_agg(json_build_object('view', v.view, 'sha256', i.sha256)
                               order by array_position($3::text[], v.view))
                 from experiment_image i
                 cross join lateral (select split_part(i.key, '/', 3) as view) v
                where i.experiment_id = e.id and i.key like 'material/' || m.slug || '/%'),
              '[]'::json
            ) as images
       from experiment e
       cross join lateral jsonb_array_elements(e.materials) with ordinality as l(link, position)
       join material m on m.slug = l.link->>'material'
      where e.id = $1
      order by l.position`,
    [row.id, lang, MATERIAL_VIEWS],
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    coverImage: { url: experimentCoverUrl(row.slug, row.cover_sha256), alt: row.cover_image_alt },
    topic: row.topic,
    ageGroup: row.age_group,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimated_minutes,
    phenomenon: row.phenomenon,
    needsAdult: row.needs_adult,
    materials: materials.rows.map(
      (m): ExperimentDetailMaterial => ({
        slug: m.slug,
        name: m.name,
        kind: m.kind,
        amount: localize(m.link, lang, MATERIAL_LINK_FIELDS).amount,
        images: m.images.map(
          (i): MaterialImage => ({ view: i.view, url: materialImageUrl(row.slug, m.slug, i.view, i.sha256) }),
        ),
      }),
    ),
    steps: positioned(row.steps, lang),
    safety: positioned(row.safety, lang),
    learnerCount: row.learner_count,
    myStatus: row.my_status,
  }
}
