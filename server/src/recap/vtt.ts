// Captions as WebVTT (docs/specs/ai-lesson-recap.md, FR-7): the recap's caption lines, served by the captions route.
import { type RecapCaption } from '../types/aiBasics.js'

const pad = (n: number, width = 2) => String(n).padStart(width, '0')

/** Seconds as a WebVTT timestamp, `hh:mm:ss.ttt`. */
export function vttTime(seconds: number): string {
  const ms = Math.max(0, Math.round(seconds * 1000))
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms % 1000, 3)}`
}

/** Line breaks inside a cue would end it early, and `-->` would start a new timing line. */
const cueText = (text: string) => text.replace(/\s*\n\s*/g, ' ').replace(/-->/g, '→')

export function toVtt(captions: RecapCaption[]): string {
  const cues = captions.map((c, i) => `${i + 1}\n${vttTime(c.start)} --> ${vttTime(c.end)}\n${cueText(c.text)}`)
  return `WEBVTT\n\n${cues.join('\n\n')}\n`
}
