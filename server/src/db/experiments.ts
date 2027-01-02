import { pool } from './pool.js'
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
} from '../types/experiment.js'
import {
  type ExperimentLearning,
  type ExperimentMaterialLink,
  MATERIAL_LINK_FIELDS,
  TEXT_ITEM_FIELDS,
  type TextItem,
} from '../content/shapes.js'
import { getDetailLearning } from './learning.js'
import { escapeLike, translated } from './sql.js'
import { experimentCoverUrl, hubImageUrl } from './images.js'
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
            e.cover_image_sha256 as cover_sha256, ${tr(where.lang(), 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes,
            jsonb_array_length(e.steps) as step_count
       from ${where.from}
      where ${where.sql}
      order by e.created_at, e.id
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
            e.cover_image_sha256 as cover_sha256, ${tr('$2', 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes, jsonb_array_length(e.steps) as step_count
       from experiment e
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
  learning: ExperimentLearning | null
  learner_count: number
  my_status: ExperimentProgressStatus | null
  phenomenon: string
  needs_adult: boolean
  has_lab: boolean
  steps: TextItem[]
  safety: TextItem[]
}

type DetailMaterialRow = {
  slug: string
  name: string
  kind: MaterialKind
  link: ExperimentMaterialLink
  model_md5: string | null
}

const materialImages = (slug: string, modelMd5: string | null): MaterialImage[] =>
  modelMd5 === null ? [] : MATERIAL_VIEWS.map((view) => ({ view, url: hubImageUrl(slug, view, modelMd5) }))

const positioned = (items: TextItem[], lang: ContentLang) =>
  items.map((item, i) => ({ position: i + 1, text: localize(item, lang, TEXT_ITEM_FIELDS).text }))

export async function getPublishedExperiment(
  slug: string,
  lang: ContentLang,
  userId: number | null = null,
): Promise<ExperimentDetail | null> {
  const result = await pool.query<ExperimentDetailRow>(
    `select e.id, e.slug, ${tr('$2', 'name')} as name, ${tr('$2', 'short_description')} as short_description,
            e.cover_image_sha256 as cover_sha256, ${tr('$2', 'cover_image_alt')} as cover_image_alt,
            e.topic, e.age_group, e.difficulty, e.estimated_minutes,
            ${tr('$2', 'phenomenon')} as phenomenon, e.needs_adult,
            jsonb_array_length(e.practice->'goal') > 0 as has_lab, e.steps, e.safety, e.learning,
            (select count(*)::int from experiment_progress p where p.experiment_id = e.id) as learner_count,
            (select p.status from experiment_progress p where p.experiment_id = e.id and p.user_id = $3) as my_status
       from experiment e
      where e.slug = $1 and e.status = 'published'`,
    [slug, lang, userId],
  )
  const row = result.rows[0]
  if (!row) return null

  const materials = await pool.query<DetailMaterialRow>(
    `select m.slug, ${translated('m', '$2', 'name')} as name, m.kind, l.link,
            (select md5(d.model::text) from hub_device d where d.slug = m.slug) as model_md5
       from experiment e
       cross join lateral jsonb_array_elements(e.materials) with ordinality as l(link, position)
       join material m on m.slug = l.link->>'material'
      where e.id = $1
      order by l.position`,
    [row.id, lang],
  )

  const { prediction, recall } = await getDetailLearning(row.id, row.learning, userId, lang)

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
    hasLab: row.has_lab,
    materials: materials.rows.map(
      (m): ExperimentDetailMaterial => ({
        slug: m.slug,
        name: m.name,
        kind: m.kind,
        quantity: m.link.quantity ?? null,
        unit: m.link.unit ?? null,
        amount: localize(m.link, lang, MATERIAL_LINK_FIELDS).amount,
        // Every view is drawn from the hub object's model; a material with no hub object has none.
        images: materialImages(m.slug, m.model_md5),
      }),
    ),
    steps: positioned(row.steps, lang),
    safety: positioned(row.safety, lang),
    learnerCount: row.learner_count,
    myStatus: row.my_status,
    prediction,
    recall,
  }
}
