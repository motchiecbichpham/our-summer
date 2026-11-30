// Admin reads and writes of case studies and experiments, drafts included. Column names are code constants, values
// always go through query parameters.
import { pool } from './pool.js'
import {
  type AdminCaseStudy,
  type AdminCaseStudyFields,
  type AdminContentSummary,
  type AdminExperiment,
  type AdminExperimentFields,
  type ContentStatus,
} from '../types/admin.js'
import { type MaterialLab } from '../content/shapes.js'
import { type StoredImage } from './images.js'

export type AdminTable = 'case_study' | 'experiment'

type Column<F> = { key: keyof F & string; column: string; json?: true }

const CASE_COLUMNS: Column<AdminCaseStudyFields>[] = [
  { key: 'slug', column: 'slug' },
  { key: 'status', column: 'status' },
  { key: 'name', column: 'name' },
  { key: 'shortDescription', column: 'short_description' },
  { key: 'storySetting', column: 'story_setting' },
  { key: 'storyProblem', column: 'story_problem' },
  { key: 'storyStakes', column: 'story_stakes' },
  { key: 'realWorldNote', column: 'real_world_note' },
  { key: 'mission', column: 'mission' },
  { key: 'coverImageAlt', column: 'cover_image_alt' },
  { key: 'locationName', column: 'location_name' },
  { key: 'countryCode', column: 'country_code' },
  { key: 'domain', column: 'domain' },
  { key: 'ageGroup', column: 'age_group' },
  { key: 'difficulty', column: 'difficulty' },
  { key: 'estimatedMinutes', column: 'estimated_minutes' },
  { key: 'outputImageUrl', column: 'output_image_url' },
  { key: 'outputImageAlt', column: 'output_image_alt' },
  { key: 'translations', column: 'translations', json: true },
  { key: 'characters', column: 'characters', json: true },
  { key: 'devices', column: 'devices', json: true },
  { key: 'practice', column: 'practice', json: true },
]

const EXPERIMENT_COLUMNS: Column<AdminExperimentFields>[] = [
  { key: 'slug', column: 'slug' },
  { key: 'status', column: 'status' },
  { key: 'name', column: 'name' },
  { key: 'shortDescription', column: 'short_description' },
  { key: 'phenomenon', column: 'phenomenon' },
  { key: 'coverImageAlt', column: 'cover_image_alt' },
  { key: 'topic', column: 'topic' },
  { key: 'ageGroup', column: 'age_group' },
  { key: 'difficulty', column: 'difficulty' },
  { key: 'estimatedMinutes', column: 'estimated_minutes' },
  { key: 'needsAdult', column: 'needs_adult' },
  { key: 'translations', column: 'translations', json: true },
  { key: 'materials', column: 'materials', json: true },
  { key: 'steps', column: 'steps', json: true },
  { key: 'safety', column: 'safety', json: true },
  { key: 'practice', column: 'practice', json: true },
]

const PATHS: Record<AdminTable, string> = { case_study: 'case-studies', experiment: 'experiments' }

export const adminCoverUrl = (table: AdminTable, slug: string, sha256: string | null) =>
  sha256 ? `/api/admin/${PATHS[table]}/${slug}/cover?v=${sha256.slice(0, 12)}` : null

type Row = Record<string, unknown> & { slug: string; cover_image_sha256: string | null; updated_at: Date }

function fromRow<F>(table: AdminTable, columns: Column<F>[], row: Row) {
  const fields = Object.fromEntries(columns.map((c) => [c.key, row[c.column]])) as F
  return {
    ...fields,
    coverImageUrl: adminCoverUrl(table, row.slug, row.cover_image_sha256),
    updatedAt: row.updated_at.toISOString(),
  }
}

const selectList = (columns: Column<unknown>[]) =>
  [...columns.map((c) => `t.${c.column}`), 't.cover_image_sha256', 't.updated_at'].join(', ')

export async function listAdminContent(table: AdminTable): Promise<AdminContentSummary[]> {
  const { rows } = await pool.query<{ slug: string; name: string; status: ContentStatus; updated_at: Date }>(
    `select slug, name, status, updated_at from ${table} order by created_at, id`,
  )
  return rows.map((r) => ({ slug: r.slug, name: r.name, status: r.status, updatedAt: r.updated_at.toISOString() }))
}

export async function getAdminCaseStudy(slug: string): Promise<AdminCaseStudy | null> {
  const { rows } = await pool.query<Row & { kit_slug: string | null }>(
    `select ${selectList(CASE_COLUMNS as Column<unknown>[])}, k.slug as kit_slug
       from case_study t left join kit k on k.id = t.kit_id
      where t.slug = $1`,
    [slug],
  )
  const row = rows[0]
  return row ? { ...fromRow('case_study', CASE_COLUMNS, row), kitSlug: row.kit_slug } : null
}

export async function getAdminExperiment(slug: string): Promise<AdminExperiment | null> {
  const { rows } = await pool.query<Row>(
    `select ${selectList(EXPERIMENT_COLUMNS as Column<unknown>[])} from experiment t where t.slug = $1`,
    [slug],
  )
  if (!rows[0]) return null
  const record = fromRow('experiment', EXPERIMENT_COLUMNS, rows[0])
  // Older rows list a material with only a free `amount`: read them in the full shape.
  const materials = record.materials.map((m) => ({ ...m, quantity: m.quantity ?? null, unit: m.unit ?? null }))
  return { ...record, materials }
}

/** A cover to store: bytes and type, or null to remove it. Left out (undefined): keep the stored one. */
export type CoverChange = { data: Buffer; type: string } | null | undefined

type Assignment = { column: string; value: unknown; cast?: string }

function assignments<F>(columns: Column<F>[], fields: F, cover: CoverChange): Assignment[] {
  const list: Assignment[] = columns.map((c) =>
    c.json ? { column: c.column, value: JSON.stringify(fields[c.key]), cast: 'jsonb' } : { column: c.column, value: fields[c.key] },
  )
  if (cover !== undefined) {
    list.push({ column: 'cover_image', value: cover?.data ?? null }, { column: 'cover_image_type', value: cover?.type ?? null })
  }
  return list
}

const placeholder = (a: Assignment, n: number) => (a.cast ? `$${n}::${a.cast}` : `$${n}`)

async function insertRow(table: AdminTable, list: Assignment[]): Promise<void> {
  await pool.query(
    `insert into ${table} (${list.map((a) => a.column).join(', ')})
     values (${list.map((a, i) => placeholder(a, i + 1)).join(', ')})`,
    list.map((a) => a.value),
  )
}

/** False when no row has `slug`. */
async function updateRow(table: AdminTable, slug: string, list: Assignment[]): Promise<boolean> {
  const result = await pool.query(
    `update ${table} set ${list.map((a, i) => `${a.column} = ${placeholder(a, i + 2)}`).join(', ')} where slug = $1`,
    [slug, ...list.map((a) => a.value)],
  )
  return (result.rowCount ?? 0) > 0
}

const caseAssignments = (fields: AdminCaseStudyFields, kitId: number | null, cover: CoverChange) => [
  ...assignments(CASE_COLUMNS, fields, cover),
  { column: 'kit_id', value: kitId },
]

export const insertCaseStudy = (fields: AdminCaseStudyFields, kitId: number | null, cover: CoverChange) =>
  insertRow('case_study', caseAssignments(fields, kitId, cover))

export const updateCaseStudy = (slug: string, fields: AdminCaseStudyFields, kitId: number | null, cover: CoverChange) =>
  updateRow('case_study', slug, caseAssignments(fields, kitId, cover))

export const insertExperiment = (fields: AdminExperimentFields, cover: CoverChange) =>
  insertRow('experiment', assignments(EXPERIMENT_COLUMNS, fields, cover))

export const updateExperiment = (slug: string, fields: AdminExperimentFields, cover: CoverChange) =>
  updateRow('experiment', slug, assignments(EXPERIMENT_COLUMNS, fields, cover))

/** False when no row has `slug`. Progress rows go with it (on delete cascade). */
export async function deleteContent(table: AdminTable, slug: string): Promise<boolean> {
  const result = await pool.query(`delete from ${table} where slug = $1`, [slug])
  return (result.rowCount ?? 0) > 0
}

export async function getAdminCover(table: AdminTable, slug: string): Promise<StoredImage | null> {
  const { rows } = await pool.query<{ content_type: string; data: Buffer; sha256: string }>(
    `select cover_image_type as content_type, cover_image as data, cover_image_sha256 as sha256
       from ${table} where slug = $1 and cover_image is not null`,
    [slug],
  )
  const row = rows[0]
  return row ? { contentType: row.content_type, data: row.data, sha256: row.sha256 } : null
}

export async function findKitId(slug: string): Promise<number | null> {
  const { rows } = await pool.query<{ id: number }>('select id from kit where slug = $1', [slug])
  return rows[0]?.id ?? null
}

/** What the content validator checks references against. */
export async function loadCatalog() {
  const [hub, materials] = await Promise.all([
    pool.query<{ slug: string; shelf: 'iot' | 'lab' }>(
      'select d.slug, c.shelf from hub_device d join hub_category c on c.id = d.category_id',
    ),
    pool.query<{ slug: string; lab: MaterialLab | null }>('select slug, lab from material'),
  ])
  const onShelf = (shelf: 'iot' | 'lab') => new Set(hub.rows.filter((r) => r.shelf === shelf).map((r) => r.slug))
  return {
    deviceSlugs: onShelf('iot'),
    labModels: onShelf('lab'),
    materialSlugs: new Set(materials.rows.map((m) => m.slug)),
    materialLabs: new Map(materials.rows.map((m) => [m.slug, m.lab])),
  }
}

/**
 * Makes the `material` rows for Device Hub objects on the lab shelf that an experiment lists but that no experiment
 * listed before: name, FR/VI name and kind (the Equipment category is equipment) come from the hub object. Existing
 * rows are left as they are.
 */
export async function addMaterialsFromHub(slugs: readonly string[]): Promise<void> {
  if (slugs.length === 0) return
  await pool.query(
    `insert into material (slug, name, kind, translations)
     select d.slug, d.name,
            case when c.slug = 'equipment' then 'equipment' else 'ingredient' end,
            coalesce(
              (select jsonb_object_agg(t.lang, jsonb_build_object('name', t.texts->>'name'))
                 from jsonb_each(d.translations) as t(lang, texts)
                where t.lang in ('fr', 'vi') and jsonb_typeof(t.texts->'name') = 'string'),
              '{}'::jsonb)
       from hub_device d
       join hub_category c on c.id = d.category_id and c.shelf = 'lab'
      where d.slug = any($1::text[])
     on conflict (slug) do nothing`,
    [slugs],
  )
}
