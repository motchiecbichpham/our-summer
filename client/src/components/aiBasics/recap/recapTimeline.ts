// The recap player's rules (docs/specs/ai-lesson-recap.md, 4 and E-5): where playback may go, which stop is next,
// Pin's pose and the caption at a time. Pure, so they are unit-tested (T-8).
import { type RecapCaption, type RecapCue, type RecapPose } from '../../../api/types'

/** Answers given so far, by question id. */
export type RecapAnswers = Record<string, string>

/** How many stops are answered: stop N counts once question N and every one before it are. */
export function answeredStops(questionIds: string[], answers: RecapAnswers): number {
  const first = questionIds.findIndex((id) => !answers[id])
  return first === -1 ? questionIds.length : first
}

/** The time of the next stop still to answer, or null when every stop is answered. */
export const openStopAt = (stops: number[], answered: number): number | null => stops[answered] ?? null

/** Where a seek to `target` lands: never past a stop that isn't answered (E-5), never outside the recap. */
export function clampSeek(target: number, stops: number[], answered: number, duration: number): number {
  const open = openStopAt(stops, answered)
  const inside = Math.min(Math.max(0, target), duration)
  return open !== null && inside > open ? open : inside
}

/** True when playback has reached the next unanswered stop. */
export function atOpenStop(time: number, stops: number[], answered: number): boolean {
  const open = openStopAt(stops, answered)
  return open !== null && time >= open
}

/** Where reopening a half-done recap starts: at the last answered stop, so the story goes on from there. */
export const resumeAt = (stops: number[], answered: number): number => (answered === 0 ? 0 : (stops[answered - 1] ?? 0))

export function poseAt(cues: RecapCue[], time: number): RecapPose {
  let pose: RecapPose = 'talk'
  for (const cue of cues) {
    if (cue.at > time) break
    pose = cue.pose
  }
  return pose
}

export const captionAt = (captions: RecapCaption[], time: number): RecapCaption | null =>
  captions.find((c) => time >= c.start && time <= c.end) ?? null

const vttSeconds = (stamp: string): number | null => {
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})\.(\d{3})$/.exec(stamp.trim())
  if (!m) return null
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000
}

/** The cues of a WebVTT file (the captions route's format), in order. */
export function parseVtt(text: string): RecapCaption[] {
  const blocks = text.replace(/\r\n?/g, '\n').split(/\n{2,}/)
  return blocks.flatMap((block) => {
    const lines = block.split('\n')
    const timing = lines.findIndex((l) => l.includes('-->'))
    if (timing === -1) return []
    const [from = '', to = ''] = (lines[timing] ?? '').split('-->')
    const start = vttSeconds(from)
    const end = vttSeconds(to.trim().split(/\s+/)[0] ?? '')
    const cueText = lines.slice(timing + 1).join(' ').trim()
    return start === null || end === null || !cueText ? [] : [{ start, end, text: cueText }]
  })
}

/** `m:ss` for the timeline. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
