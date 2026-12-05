// Pin's recap (docs/specs/ai-lesson-recap.md): the recap shown on a lesson page, and its audio and captions.
import { type ExperimentLearning, LEARNING_RECALL_FIELDS } from '../content/shapes.js'
import { type MarkableQuestion } from '../learning/recallMark.js'
import { correctOption, optionsFor } from '../learning/views.js'
import { type AiRecap, type RecapCaption, type RecapCue, type RecapReplayQuestion } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'
import { localize } from './localize.js'
import { type Db } from './aiLessons.js'
import { pool } from './pool.js'

const recapPath = (slug: string, lang: ContentLang) =>
  `/api/ai-lessons/${slug}/recap/${lang}`

type RecapRow = {
  transcript: string
  duration_seconds: number
  captions: RecapCaption[]
  stops: number[]
  cues: RecapCue[]
  audio_sha256: string
}

/** The recall questions with their answers and whys, in `lang` (for marking, and for a replay). */
export function markableQuestions(learning: Pick<ExperimentLearning, 'recall'>, lang: ContentLang): MarkableQuestion[] {
  return learning.recall.map((q) => ({
    id: q.id,
    correctOptionId: correctOption(q.options)?.id ?? '',
    why: localize(q, lang, LEARNING_RECALL_FIELDS).why,
  }))
}

export function replayQuestions(learning: Pick<ExperimentLearning, 'recall'>, lang: ContentLang): RecapReplayQuestion[] {
  const marks = markableQuestions(learning, lang)
  return learning.recall.map((q, i) => ({
    id: q.id,
    text: localize(q, lang, LEARNING_RECALL_FIELDS).question,
    options: optionsFor(q.options, lang),
    correctOptionId: marks[i]?.correctOptionId ?? '',
    why: marks[i]?.why ?? '',
  }))
}

/** The lesson's recap in `lang`, or null when there is none (English is never a fallback, FR-2). */
export async function findRecap(
  db: Db,
  lessonId: number,
  slug: string,
  lang: ContentLang,
  replay: RecapReplayQuestion[] | null,
): Promise<AiRecap | null> {
  const result = await db.query<RecapRow>(
    `select transcript, duration_seconds, captions, stops, cues, audio_sha256
       from ai_lesson_recap where lesson_id = $1 and lang = $2`,
    [lessonId, lang],
  )
  const row = result.rows[0]
  if (!row) return null
  const version = `?v=${row.audio_sha256.slice(0, 12)}`
  return {
    durationSeconds: row.duration_seconds,
    stops: row.stops,
    cues: row.cues,
    captionsUrl: `${recapPath(slug, lang)}/captions${version}`,
    audioUrl: `${recapPath(slug, lang)}/audio${version}`,
    transcript: row.transcript,
    voice: 'ai',
    replay,
  }
}

export type RecapAudio = { contentType: string; data: Buffer; sha256: string }

export async function getRecapAudio(slug: string, lang: ContentLang): Promise<RecapAudio | null> {
  const result = await pool.query<{ audio_type: string; audio: Buffer; audio_sha256: string }>(
    `select r.audio_type, r.audio, r.audio_sha256
       from ai_lesson_recap r join ai_lesson al on al.id = r.lesson_id
      where al.slug = $1 and al.status = 'published' and r.lang = $2`,
    [slug, lang],
  )
  const row = result.rows[0]
  return row ? { contentType: row.audio_type, data: row.audio, sha256: row.audio_sha256 } : null
}

export type RecapCaptions = { captions: RecapCaption[]; sha256: string }

export async function getRecapCaptions(slug: string, lang: ContentLang): Promise<RecapCaptions | null> {
  const result = await pool.query<{ captions: RecapCaption[]; audio_sha256: string }>(
    `select r.captions, r.audio_sha256
       from ai_lesson_recap r join ai_lesson al on al.id = r.lesson_id
      where al.slug = $1 and al.status = 'published' and r.lang = $2`,
    [slug, lang],
  )
  const row = result.rows[0]
  return row ? { captions: row.captions, sha256: row.audio_sha256 } : null
}
