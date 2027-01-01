import { createHash } from 'node:crypto'
import { pool } from './pool.js'
import { type HubModel, renderHubView, RENDER_VERSION } from '../hub/render.js'
import { type MaterialView } from '../types/experiment.js'

export type StoredImage = { contentType: string; data: Buffer; sha256: string }

type ImageRow = { content_type: string; data: Buffer; sha256: string }

const withVersion = (path: string, sha256: string | null) => (sha256 ? `${path}?v=${sha256.slice(0, 12)}` : path)

export const caseStudyCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/case-studies/${slug}/images/cover`, sha256)

export const experimentCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/experiments/${slug}/images/cover`, sha256)

export const lifeScienceCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/life-science-courses/${slug}/images/cover`, sha256)

export const lifeScienceExerciseCoverUrl = (slug: string, sha256: string | null) =>
  withVersion(`/api/life-science-exercises/${slug}/images/cover`, sha256)

/** Version of a hub object's drawings: changes when its model or the renderer changes. `modelMd5` is md5(model::text). */
export const hubImageVersion = (modelMd5: string) =>
  createHash('sha256').update(`${RENDER_VERSION}:${modelMd5}`).digest('hex')

export const hubImageUrl = (hubSlug: string, view: MaterialView, modelMd5: string) =>
  withVersion(`/api/device-hub/${hubSlug}/images/${view}`, hubImageVersion(modelMd5))

const toImage = (row: ImageRow | undefined): StoredImage | null =>
  row ? { contentType: row.content_type, data: row.data, sha256: row.sha256 } : null

export async function getCaseStudyCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select cover_image_type as content_type, cover_image as data, cover_image_sha256 as sha256
       from case_study
      where slug = $1 and status = 'published' and cover_image is not null`,
    [slug],
  )
  return toImage(result.rows[0])
}

export async function getExperimentCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select cover_image_type as content_type, cover_image as data, cover_image_sha256 as sha256
       from experiment
      where slug = $1 and status = 'published' and cover_image is not null`,
    [slug],
  )
  return toImage(result.rows[0])
}

export async function getLifeScienceCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select cover_image_type as content_type, cover_image as data, cover_image_sha256 as sha256
       from life_science_course
      where slug = $1 and status = 'published' and cover_image is not null`,
    [slug],
  )
  return toImage(result.rows[0])
}

export async function getLifeScienceExerciseCover(slug: string): Promise<StoredImage | null> {
  const result = await pool.query<ImageRow>(
    `select cover_image_type as content_type, cover_image as data, cover_image_sha256 as sha256
       from life_science_exercise
      where slug = $1 and status = 'published' and cover_image is not null`,
    [slug],
  )
  return toImage(result.rows[0])
}

// Drawn views by slug and view; an entry is redrawn when the model's version changes. Bounded by the hub's size.
const drawn = new Map<string, StoredImage>()

/**
 * One flat view of a Device Hub object, drawn from its 3D model (hub_device.model) on request.
 * Hub objects are public, like the hub itself.
 */
export async function getHubImage(hubSlug: string, view: MaterialView): Promise<StoredImage | null> {
  const result = await pool.query<{ model: HubModel; model_md5: string }>(
    `select model, md5(model::text) as model_md5 from hub_device where slug = $1`,
    [hubSlug],
  )
  const row = result.rows[0]
  if (!row) return null
  const sha256 = hubImageVersion(row.model_md5)
  const key = `${hubSlug}/${view}`
  const cached = drawn.get(key)
  if (cached?.sha256 === sha256) return cached
  const image = { contentType: 'image/svg+xml', data: Buffer.from(renderHubView(row.model, view)), sha256 }
  drawn.set(key, image)
  return image
}
