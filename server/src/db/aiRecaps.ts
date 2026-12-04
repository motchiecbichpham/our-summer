// Pin's recap (docs/specs/ai-lesson-recap.md): one `ai_lesson_recap` row per AI lesson and language. A language
// without a row has no recap: English is never a fallback (FR-2).
import { type RecapCaption, type RecapRow } from '../ai/recap.js'
import { type ContentLang } from '../types/lang.js'
import { type PoolClient } from 'pg'
import { pool } from './pool.js'

type Db = Pick<PoolClient, 'query'>

const PUBLISHED_LESSON = `join ai_lesson al on al.id = r.lesson_id and al.status = 'published'`

/** The recap of a published lesson in `lang`, without its audio; undefined when there is none. */
export async function findRecap(db: Db, lessonId: number, lang: ContentLang): Promise<RecapRow | undefined> {
  const result = await db.query<RecapRow>(
    `select r.duration_seconds::float8 as duration_seconds, r.stops, r.cues, r.captions, r.audio_sha256
       from ai_lesson_recap r ${PUBLISHED_LESSON}
      where r.lesson_id = $1 and r.lang = $2`,
    [lessonId, lang],
  )
  return result.rows[0]
}

export type RecapAudio = { contentType: string; data: Buffer; sha256: string }

/** The narration audio of a published lesson's recap in `lang`, or null. */
export async function getRecapAudio(slug: string, lang: ContentLang): Promise<RecapAudio | null> {
  const result = await pool.query<{ content_type: string; data: Buffer; sha256: string }>(
    `select r.audio_type as content_type, r.audio as data, r.audio_sha256 as sha256
       from ai_lesson_recap r ${PUBLISHED_LESSON}
      where al.slug = $1 and r.lang = $2`,
    [slug, lang],
  )
  const row = result.rows[0]
  return row ? { contentType: row.content_type, data: row.data, sha256: row.sha256 } : null
}

export type RecapCaptions = { captions: RecapCaption[]; sha256: string }

/** The timed captions of a published lesson's recap in `lang`, or null. */
export async function getRecapCaptions(slug: string, lang: ContentLang): Promise<RecapCaptions | null> {
  const result = await pool.query<{ captions: RecapCaption[]; sha256: string }>(
    `select r.captions, r.audio_sha256 as sha256
       from ai_lesson_recap r ${PUBLISHED_LESSON}
      where al.slug = $1 and r.lang = $2`,
    [slug, lang],
  )
  return result.rows[0] ?? null
}
