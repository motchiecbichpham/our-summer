import { pool } from '../db.js'
import { type MaterialView } from '../types/experiment.js'

export type StoredImage = { contentType: string; data: Buffer; sha256: string }

type ImageRow = { content_type: string; data: Buffer; sha256: string }

const withVersion = (path: string, sha256: string | null) => (sha256 ? `${path}?v=${sha256.slice(0, 12)}` : path)

export const caseStudyCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/case-studies/${slug}/images/cover`, sha256)

export const experimentCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/experiments/${slug}/images/cover`, sha256)

export const materialImageUrl = (experimentSlug: string, materialSlug: string, view: MaterialView, sha256: string) =>
  withVersion(`/api/experiments/${experimentSlug}/materials/${materialSlug}/images/${view}`, sha256)

const toImage = (row: ImageRow | undefined): StoredImage | null =>
  row ? { contentType: row.content_type, data: row.data, sha256: row.sha256 } : null

export async function getCaseStudyCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select i.content_type, i.data, i.sha256
       from case_study_image i
       join case_study cs on cs.id = i.case_study_id
      where cs.slug = $1 and cs.status = 'published' and i.key = 'cover'`,
    [slug],
  )
  return toImage(result.rows[0])
}

export async function getExperimentCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select i.content_type, i.data, i.sha256
       from experiment_image i
       join experiment e on e.id = i.experiment_id
      where e.slug = $1 and e.status = 'published' and i.key = 'cover'`,
    [slug],
  )
  return toImage(result.rows[0])
}

export async function getMaterialImage(
  experimentSlug: string,
  materialSlug: string,
  view: MaterialView,
): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select i.content_type, i.data, i.sha256
       from experiment_image i
       join experiment e on e.id = i.experiment_id
      where e.slug = $1 and e.status = 'published' and i.key = 'material/' || $2::text || '/' || $3::text`,
    [experimentSlug, materialSlug, view],
  )
  return toImage(result.rows[0])
}
