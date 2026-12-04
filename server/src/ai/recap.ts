// Pin's recap (docs/specs/ai-lesson-recap.md): what an `ai_lesson_recap` row becomes in the API. Pure, so the
// captions, the transcript and the WebVTT file all come from the same stored text (FR-7) and are unit-tested.
import { type AiRecap, type AiRecapCue } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'

/** One timed line of the narration, in seconds. */
export type RecapCaption = { start: number; end: number; text: string }

/** An `ai_lesson_recap` row without its audio bytes. */
export type RecapRow = {
  duration_seconds: number
  stops: number[]
  cues: AiRecapCue[]
  captions: RecapCaption[]
  audio_sha256: string
}

/** The narration as one text: the captions in order, joined by spaces. */
export const transcriptOf = (captions: readonly RecapCaption[]): string =>
  captions
    .map((c) => c.text.trim())
    .filter(Boolean)
    .join(' ')

/** `seconds` as a WebVTT timestamp, `hh:mm:ss.mmm`. */
export function vttTime(seconds: number): string {
  const ms = Math.round(Math.max(0, seconds) * 1000)
  const pad = (n: number, width = 2) => String(n).padStart(width, '0')
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor(ms / 60_000) % 60
  const s = Math.floor(ms / 1000) % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms % 1000, 3)}`
}

/** A caption's text made safe for a WebVTT cue: no blank line (which would end the cue) and no `-->`. */
const cueText = (text: string) =>
  text
    .trim()
    .replace(/\r/g, '')
    .replace(/\n\s*\n/g, '\n')
    .replace(/-->/g, '→')

/** The captions as a WebVTT file. */
export function toVtt(captions: readonly RecapCaption[]): string {
  const cues = captions.map((c, i) => `${i + 1}\n${vttTime(c.start)} --> ${vttTime(c.end)}\n${cueText(c.text)}`)
  return ['WEBVTT', ...cues].join('\n\n') + '\n'
}

const recapPath = (slug: string, lang: ContentLang) =>
  `/api/ai-lessons/${encodeURIComponent(slug)}/recap/${lang}`

/** The media URLs carry `?v=` with the audio's hash, so a new recording is never served from an old cache. */
export function recapView(row: RecapRow, slug: string, lang: ContentLang): AiRecap {
  const version = `?v=${row.audio_sha256.slice(0, 12)}`
  return {
    durationSeconds: Number(row.duration_seconds),
    stops: row.stops,
    cues: row.cues,
    captionsUrl: `${recapPath(slug, lang)}/captions${version}`,
    audioUrl: `${recapPath(slug, lang)}/audio${version}`,
    transcript: transcriptOf(row.captions),
    voice: 'ai',
  }
}
