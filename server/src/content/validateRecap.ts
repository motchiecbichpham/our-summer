// Rules for a stored recap the database can't check (docs/specs/ai-lesson-recap.md, FR-1, FR-7, BR-4, NFR-1).
import { RECAP_MAX_SECONDS, RECAP_MIN_SECONDS, RECAP_STOPS } from '../recap/script.js'
import { RECAP_POSES, type RecapCaption, type RecapCue } from '../types/aiBasics.js'

export const RECAP_AUDIO_MAX_BYTES = 1.5 * 1024 * 1024

export type StoredRecap = {
  transcript: string
  durationSeconds: number
  captions: RecapCaption[]
  stops: number[]
  cues: RecapCue[]
  audioBytes: number
}

const words = (text: string) => text.trim().split(/\s+/).join(' ')

const ordered = (times: number[]) => times.every((t, i) => i === 0 || t >= (times[i - 1] ?? 0))

/** Problems with one recap, each a sentence; empty when it is fine. */
export function recapProblems(r: StoredRecap): string[] {
  const problems: string[] = []
  const inside = (t: number) => Number.isFinite(t) && t >= 0 && t <= r.durationSeconds
  if (!(r.durationSeconds >= RECAP_MIN_SECONDS && r.durationSeconds <= RECAP_MAX_SECONDS)) {
    problems.push(`lasts ${r.durationSeconds} s; must be ${RECAP_MIN_SECONDS}–${RECAP_MAX_SECONDS} s`)
  }
  if (r.stops.length !== RECAP_STOPS || !r.stops.every((s) => s > 0 && s < r.durationSeconds) || !((r.stops[0] ?? 0) < (r.stops[1] ?? 0))) {
    problems.push('needs 2 increasing stops inside the recap')
  }
  if (r.transcript.trim() === '') problems.push('has no transcript')
  if (r.captions.length === 0) problems.push('has no captions')
  if (r.captions.some((c) => c.text.trim() === '' || !inside(c.start) || !inside(c.end) || c.end < c.start)) {
    problems.push('has a caption that is empty or outside the recap')
  }
  if (!ordered(r.captions.map((c) => c.start))) problems.push('has captions out of order')
  if (words(r.captions.map((c) => c.text).join(' ')) !== words(r.transcript)) {
    problems.push('captions do not match the narration word for word')
  }
  if (r.cues.length === 0 || r.cues.some((c) => !RECAP_POSES.includes(c.pose) || !inside(c.at)) || !ordered(r.cues.map((c) => c.at))) {
    problems.push('needs pose cues in order, inside the recap')
  }
  if (r.audioBytes > RECAP_AUDIO_MAX_BYTES) problems.push(`audio is ${r.audioBytes} bytes; at most ${RECAP_AUDIO_MAX_BYTES}`)
  return problems
}
