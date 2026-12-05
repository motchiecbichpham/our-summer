// Timing a voiced script (docs/ai-recaps/README.md): the voice returns when each character is spoken, and the
// captions, the stops and Pin's cues are read off those times. Pure, so it is tested without the voice service.
import { type RecapCaption, type RecapCue } from '../types/aiBasics.js'
import { isSpoken, narrationOf, type ScriptLine } from './script.js'

/** Character times from the voice (ElevenLabs `alignment`), for exactly the narration text that was sent. */
export type Alignment = {
  characters: string[]
  character_start_times_seconds: number[]
  character_end_times_seconds: number[]
}

export type RecapTiming = {
  transcript: string
  durationSeconds: number
  captions: RecapCaption[]
  stops: number[]
  cues: RecapCue[]
}

/** A caption line is at most this long; longer sentences are split at a comma or a space. */
export const CAPTION_MAX_CHARS = 84
/** Quiet after the last word before the recap ends. */
const TAIL_SECONDS = 0.6

const round = (n: number) => Math.round(n * 100) / 100

type Span = { start: number; end: number }

/** Splits a line into caption spans (character offsets into it): sentences, then long ones at a comma or space. */
export function captionSpans(text: string): Span[] {
  const sentences: Span[] = []
  const re = /[^.!?…]+(?:[.!?…]+["”’»)]*|$)/g
  for (let m = re.exec(text); m && m[0].length > 0; m = re.exec(text)) {
    const lead = m[0].length - m[0].trimStart().length
    const body = m[0].trim()
    if (body) sentences.push({ start: m.index + lead, end: m.index + lead + body.length })
  }
  return sentences.flatMap((s) => splitLong(text, s))
}

function splitLong(text: string, span: Span): Span[] {
  if (span.end - span.start <= CAPTION_MAX_CHARS) return [span]
  const middle = span.start + Math.floor((span.end - span.start) / 2)
  const slice = text.slice(span.start, span.end)
  const breaks = [...slice.matchAll(/[,;:–—] |\s/g)].map((m) => ({ at: span.start + m.index + m[0].length, comma: m[0].trim() !== '' }))
  if (breaks.length === 0) return [span]
  // Prefer a comma near the middle, else the space nearest to it.
  const near = (b: { at: number }) => Math.abs(b.at - middle)
  const commas = breaks.filter((b) => b.comma && near(b) < (span.end - span.start) / 4)
  const best = (commas.length > 0 ? commas : breaks).reduce((a, b) => (near(b) < near(a) ? b : a))
  const leftEnd = text.slice(span.start, best.at).trimEnd().length + span.start
  return [...splitLong(text, { start: span.start, end: leftEnd }), ...splitLong(text, { start: best.at, end: span.end })]
}

/** Captions, stops and cues for a script whose narration was voiced with `alignment`. */
export function timeNarration(lines: ScriptLine[], alignment: Alignment): RecapTiming {
  const transcript = narrationOf(lines)
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = alignment
  if (characters.join('') !== transcript || starts.length !== characters.length || ends.length !== characters.length) {
    throw new Error('The voice timing does not match the narration text')
  }
  const startAt = (i: number) => starts[i] ?? 0
  const endAt = (i: number) => ends[i] ?? 0

  const captions: RecapCaption[] = []
  const cues: RecapCue[] = []
  const stops: number[] = []
  let offset = 0
  for (const line of lines) {
    if (!isSpoken(line)) {
      stops[line.stop - 1] = round(endAt(offset - 2) + 0.2)
      continue
    }
    const text = line.text.trim()
    cues.push({ at: round(startAt(offset)), pose: line.pose })
    for (const span of captionSpans(text)) {
      captions.push({
        start: round(startAt(offset + span.start)),
        end: round(endAt(offset + span.end - 1)),
        text: text.slice(span.start, span.end),
      })
    }
    offset += text.length + 1
  }
  return { transcript, durationSeconds: round(endAt(characters.length - 1) + TAIL_SECONDS), captions, stops, cues }
}
