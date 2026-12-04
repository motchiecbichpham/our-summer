// Pin's recap content rules the database can't check (docs/specs/ai-lesson-recap.md, FR-1, FR-3, BR-2, BR-4,
// NFR-1). `content.integration.test.ts` runs them on the seeds; the recap import script runs them before it writes one.
import { type RecapCaption } from '../ai/recap.js'
import { AI_RECAP_POSES, type AiRecapCue } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'
import { type Problem, reporter } from './validate.js'

export const RECAP_MIN_SECONDS = 45
export const RECAP_MAX_SECONDS = 90
export const RECAP_STOPS = 2
export const RECAP_AUDIO_MAX_BYTES = 1.5 * 1024 * 1024
export const RECAP_AUDIO_TYPES = ['audio/mpeg', 'audio/ogg', 'audio/mp4', 'audio/webm'] as const
/** The longest one caption line may be, so it fits under the scene. */
export const RECAP_CAPTION_MAX = 160
/** The longest silence between two captions: longer, and the captions don't cover the narration. */
export const RECAP_CAPTION_GAP_MAX = 3

/** Words that mark text nobody wrote for real (BR-2). */
const PLACEHOLDER = /\b(lorem|ipsum|todo|tbd|placeholder|xxx)\b/i

/** A recap in one language, as stored (`ai_lesson_recap`), with the size of its audio. */
export type RecapObject = {
  slug: string
  lang: ContentLang
  duration_seconds: number
  stops: unknown
  cues: unknown
  captions: unknown
  audio_bytes: number
  audio_type: string
}

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function checkStops(report: (path: string, message: string) => void, stops: unknown, duration: number) {
  if (!Array.isArray(stops) || stops.length !== RECAP_STOPS) return report('stops', `must hold exactly ${RECAP_STOPS} times`)
  stops.forEach((t, i) => {
    if (!isNumber(t) || t <= 0 || t >= duration) report(`stops[${i}]`, 'must be a time inside the recap')
    else if (i > 0 && t <= (stops[i - 1] as number)) report(`stops[${i}]`, 'must come after the stop before it')
  })
}

function checkCues(report: (path: string, message: string) => void, cues: unknown, duration: number) {
  if (!Array.isArray(cues)) return report('cues', 'must be a list')
  cues.forEach((cue: unknown, i) => {
    const path = `cues[${i}]`
    if (!isObject(cue)) return report(path, 'must be an object')
    const { at, pose } = cue as Partial<AiRecapCue>
    if (!isNumber(at) || at < 0 || at > duration) report(`${path}.at`, 'must be a time inside the recap')
    else if (i > 0 && at <= ((cues[i - 1] as AiRecapCue).at ?? -1)) report(`${path}.at`, 'must come after the cue before it')
    if (!(AI_RECAP_POSES as readonly unknown[]).includes(pose)) report(`${path}.pose`, `must be one of ${AI_RECAP_POSES.join(', ')}`)
  })
}

function checkCaptions(report: (path: string, message: string) => void, captions: unknown, duration: number) {
  if (!Array.isArray(captions) || captions.length === 0) return report('captions', 'must hold the narration')
  let previousEnd = 0
  captions.forEach((caption: unknown, i) => {
    const path = `captions[${i}]`
    if (!isObject(caption)) return report(path, 'must be an object')
    const { start, end, text } = caption as Partial<RecapCaption>
    if (typeof text !== 'string' || text.trim().length === 0) report(`${path}.text`, 'is required')
    else if (text.length > RECAP_CAPTION_MAX) report(`${path}.text`, `must be at most ${RECAP_CAPTION_MAX} characters long`)
    else if (PLACEHOLDER.test(text)) report(`${path}.text`, 'must be real narration, not placeholder text')
    if (!isNumber(start) || !isNumber(end) || start < 0 || end <= start || end > duration) {
      report(path, 'must start before it ends, inside the recap')
      if (isNumber(end)) previousEnd = Math.min(end, duration)
      return
    }
    if (start < previousEnd) report(`${path}.start`, 'must not overlap the caption before it')
    else if (start - previousEnd > RECAP_CAPTION_GAP_MAX) report(`${path}.start`, `leaves more than ${RECAP_CAPTION_GAP_MAX} s uncaptioned`)
    previousEnd = end
  })
  if (duration - previousEnd > RECAP_CAPTION_GAP_MAX) report('captions', `leave more than ${RECAP_CAPTION_GAP_MAX} s uncaptioned at the end`)
}

export function validateRecap(recap: RecapObject): Problem[] {
  const { problems, report } = reporter(`ai_lesson_recap:${recap.slug}:${recap.lang}`)
  const duration = recap.duration_seconds
  if (!isNumber(duration) || duration < RECAP_MIN_SECONDS || duration > RECAP_MAX_SECONDS) {
    report('duration_seconds', `must be ${RECAP_MIN_SECONDS} to ${RECAP_MAX_SECONDS} seconds`)
    return problems
  }
  checkStops(report, recap.stops, duration)
  checkCues(report, recap.cues, duration)
  checkCaptions(report, recap.captions, duration)
  if (recap.audio_bytes <= 0 || recap.audio_bytes > RECAP_AUDIO_MAX_BYTES) report('audio', 'must be 1 byte to 1.5 MB')
  if (!(RECAP_AUDIO_TYPES as readonly string[]).includes(recap.audio_type)) {
    report('audio_type', `must be one of ${RECAP_AUDIO_TYPES.join(', ')}`)
  }
  return problems
}
