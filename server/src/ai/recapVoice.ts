// The narration step of Pin's recap authoring (docs/specs/ai-lesson-recap.md, scope 7; docs/recaps/README.md): a
// script of lines becomes one ElevenLabs request, and the character timings it returns become the captions, the 2
// stops and Pin's cues. Pure: `scripts/recapVoice.ts` makes the request and writes the files.
import { type RecapCaption } from './recap.js'
import { type RecapScript } from './recapSeed.js'
import { AI_RECAP_POSES, type AiRecapCue, type AiRecapPose } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'

/** One narration line: one caption. `stopAfter`: the recap stops when it ends (exactly 2 lines have it). */
export type VoiceLine = { text: string; pose?: AiRecapPose; stopAfter?: boolean }

/** `docs/recaps/<slug>/<lang>.script.json`: the narration to voice, written and reviewed before it is voiced. */
export type VoiceSource = { lines: VoiceLine[] }

/** ElevenLabs' character timings for the text it was sent. */
export type VoiceAlignment = {
  characters: string[]
  character_start_times_seconds: number[]
  character_end_times_seconds: number[]
}

export type VoiceConfig = { voiceId: string; modelId: string }

/** What the voiced recap records about its voice, so a reviewer knows what to listen for. */
export type VoiceRecord = { provider: 'elevenlabs'; voiceId: string; modelId: string }

export const ELEVENLABS_URL = 'https://api.elevenlabs.io/v1/text-to-speech'
/** 96 kb/s MP3: 90 s of narration stays under the 1.5 MB limit (NFR-1). */
export const ELEVENLABS_FORMAT = 'mp3_44100_96'
/**
 * The model per language when ELEVENLABS_MODEL_ID is not set: Multilingual v2 reads English and French best;
 * Vietnamese needs a v2.5 model. Check these against ElevenLabs' current model list before voicing.
 */
export const DEFAULT_MODELS: Record<ContentLang, string> = {
  en: 'eleven_multilingual_v2',
  fr: 'eleven_multilingual_v2',
  vi: 'eleven_turbo_v2_5',
}

/** A blank line between lines gives the voice a natural pause and keeps each line's characters apart. */
export const LINE_JOIN = '\n\n'
/** A stop comes this long after its line ends, so the last word isn't cut. */
const STOP_AFTER = 0.25
/** Silence kept after the last word. */
const TAIL = 0.4
const RECAP_STOPS = 2

const round = (seconds: number) => Math.round(seconds * 100) / 100

/** What is wrong with a script before it is sent (empty, no pose, or not exactly 2 stops). */
export function sourceProblems(source: VoiceSource): string[] {
  const problems: string[] = []
  if (!Array.isArray(source.lines) || source.lines.length === 0) return ['lines: must hold the narration']
  source.lines.forEach((line, i) => {
    if (typeof line.text !== 'string' || line.text.trim() === '') problems.push(`lines[${i}].text: is required`)
    if (line.pose !== undefined && !AI_RECAP_POSES.includes(line.pose)) {
      problems.push(`lines[${i}].pose: must be one of ${AI_RECAP_POSES.join(', ')}`)
    }
  })
  const stops = source.lines.filter((l) => l.stopAfter).length
  if (stops !== RECAP_STOPS) problems.push(`lines: exactly ${RECAP_STOPS} lines need "stopAfter": true (found ${stops})`)
  if (source.lines[source.lines.length - 1]?.stopAfter) problems.push('lines: the last line cannot be a stop')
  return problems
}

export const narrationText = (source: VoiceSource): string => source.lines.map((l) => l.text.trim()).join(LINE_JOIN)

/** The ElevenLabs "text to speech with timestamps" request for a script. */
export function voiceRequest(source: VoiceSource, lang: ContentLang, config: VoiceConfig) {
  return {
    url: `${ELEVENLABS_URL}/${encodeURIComponent(config.voiceId)}/with-timestamps?output_format=${ELEVENLABS_FORMAT}`,
    body: {
      text: narrationText(source),
      model_id: config.modelId,
      // Only the v2.5 models take a language code; the others read the language from the text.
      ...(config.modelId.includes('v2_5') ? { language_code: lang } : {}),
    },
  }
}

/** Each line's [first, last] character index in the joined text, skipping nothing: lines are trimmed. */
function lineSpans(source: VoiceSource): [number, number][] {
  let at = 0
  return source.lines.map((l) => {
    const text = l.text.trim()
    const span: [number, number] = [at, at + text.length - 1]
    at += text.length + LINE_JOIN.length
    return span
  })
}

/**
 * The recap's timing from ElevenLabs' alignment: a caption per line from its first word to the next line's (the first
 * from 0, so there is no silence without a caption), a stop just after each `stopAfter` line, and a cue where a line sets a pose.
 */
export function timingFromAlignment(source: VoiceSource, alignment: VoiceAlignment): Omit<RecapScript, 'reviewed'> {
  const text = narrationText(source)
  if (alignment.characters.join('') !== text) throw new Error('The alignment does not match the narration text')
  const starts = alignment.character_start_times_seconds
  const ends = alignment.character_end_times_seconds
  const spans = lineSpans(source)
  const lineStart = spans.map(([first]) => starts[first] ?? 0)
  const lineEnd = spans.map(([, last]) => ends[last] ?? 0)
  const durationSeconds = round((lineEnd[lineEnd.length - 1] ?? 0) + TAIL)

  const captions: RecapCaption[] = source.lines.map((l, i) => ({
    start: i === 0 ? 0 : round(lineStart[i] as number),
    end: round(i < source.lines.length - 1 ? (lineStart[i + 1] as number) : durationSeconds),
    text: l.text.trim(),
  }))
  const stops = source.lines.flatMap((l, i) =>
    l.stopAfter ? [round(Math.min((lineEnd[i] as number) + STOP_AFTER, lineStart[i + 1] as number))] : [],
  )
  const cues: AiRecapCue[] = [{ at: 0, pose: source.lines[0]?.pose ?? 'talk' }]
  source.lines.forEach((l, i) => {
    const at = round(lineStart[i] as number)
    if (i > 0 && l.pose && at > (cues[cues.length - 1] as AiRecapCue).at) cues.push({ at, pose: l.pose })
  })
  return { durationSeconds, stops, cues, captions }
}
