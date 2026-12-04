// Pin's recap player rules (docs/specs/ai-lesson-recap.md, 4 and 7). Pure, so the stops, seeking and the answers
// kept on this device are unit-tested apart from the audio element.
import { type AiRecapCue, type AiRecapPose, type RecallMark, type RecallQuestion, type RecallResult } from '../../../api/types'
import { type MessageKey } from '../../../i18n'
import { daysUntil, starsEarned } from '../../lab/learning/learningDisplay'
import type { CoachFigureState } from '../../../three/CoachFigure'

/** One timed caption line, in seconds. */
export type RecapCaption = { start: number; end: number; text: string }

/** Recap answers: question id → option id, only for stops the student moved on from (Continue). */
export type RecapAnswers = Record<string, string>

/** How far ← and → move, in seconds. */
export const SEEK_STEP = 5

const VTT_TIME = /^(?:(\d+):)?(\d{1,2}):(\d{2})\.(\d{3})$/

function vttSeconds(stamp: string): number | null {
  const m = VTT_TIME.exec(stamp.trim())
  if (!m) return null
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000
}

/** The cues of a WebVTT file: each block's timing line and the text lines after it. */
export function parseVtt(vtt: string): RecapCaption[] {
  const blocks = vtt.replace(/\r\n?/g, '\n').split(/\n{2,}/)
  return blocks.flatMap((block) => {
    const lines = block.split('\n')
    const timing = lines.findIndex((line) => line.includes('-->'))
    if (timing < 0) return []
    const [from = '', rest = ''] = (lines[timing] as string).split('-->')
    const start = vttSeconds(from)
    const end = vttSeconds(rest.trim().split(/\s+/)[0] ?? '')
    const text = lines.slice(timing + 1).join('\n').trim()
    return start === null || end === null || !text ? [] : [{ start, end, text }]
  })
}

/** The caption showing at `time`, or null between lines. */
export const captionAt = (captions: readonly RecapCaption[], time: number): RecapCaption | null =>
  captions.find((c) => time >= c.start && time < c.end) ?? null

/** Pin's pose at `time`: the last cue that has started, or talking before the first. */
export function poseAt(cues: readonly AiRecapCue[], time: number): AiRecapPose {
  let pose: AiRecapPose = 'talk'
  for (const cue of cues) {
    if (cue.at > time) break
    pose = cue.pose
  }
  return pose
}

const FIGURE_STATE: Record<AiRecapPose, CoachFigureState> = {
  talk: 'watching',
  nod: 'nod',
  point: 'point',
  think: 'thinking',
}

/** What Pin does: asks at a stop, cheers or nods at the results, else follows the narration's cue. */
export function figureState(pose: AiRecapPose, phase: 'play' | 'stop' | 'results', allRight = false): CoachFigureState {
  if (phase === 'stop') return 'ask'
  if (phase === 'results') return allRight ? 'cheer' : 'nod'
  return FIGURE_STATE[pose]
}

/** The first stop whose question isn't answered yet (stop N asks question N), or null when all are. */
export function openStop(questions: readonly RecallQuestion[], answers: RecapAnswers, stops: readonly number[]): number | null {
  const i = questions.findIndex((q, n) => n < stops.length && !answers[q.id])
  return i < 0 ? null : i
}

/** Where a seek lands: never past a stop that isn't answered (E-5), never outside the recap. */
export function clampSeek(target: number, duration: number, stops: readonly number[], open: number | null): number {
  const limit = open === null ? duration : Math.min(duration, stops[open] ?? duration)
  return Math.max(0, Math.min(target, limit))
}

/** Whether playback at `time` has reached the open stop, so the recap pauses and asks. */
export const atStop = (time: number, stops: readonly number[], open: number | null): boolean =>
  open !== null && stops[open] !== undefined && time >= (stops[open] as number)

/** Where a reopened recap resumes: at the last answered stop, or the start (spec 4, "Closed mid-way"). */
export function resumeAt(stops: readonly number[], open: number | null): number {
  const answered = open === null ? stops.length : open
  return answered === 0 ? 0 : (stops[answered - 1] ?? 0)
}

/** `m:ss`. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// --- The end of the recap (spec 4, "Results") ---

/** A due round checked by the server, or a replay checked on the device (FR-6). */
export type RecapOutcome = { kind: 'round'; result: RecallResult } | { kind: 'replay'; marks: RecallMark[] }

export type OutcomeLine = { key: MessageKey; params?: Record<string, number> }

export const outcomeMarks = (outcome: RecapOutcome): RecallMark[] =>
  outcome.kind === 'round' ? outcome.result.results : outcome.marks

/** The lines under the marks: the stars and when the next round is due; a replay only says it gives no stars. */
export function outcomeLines(outcome: RecapOutcome, now: Date): OutcomeLine[] {
  if (outcome.kind === 'replay') return [{ key: 'recap.replayNote' }]
  const { result } = outcome
  const right = result.results.every((r) => r.correct)
  const stars = starsEarned(result)
  const next = result.nextDueAt === null ? null : daysUntil(result.nextDueAt, now)
  const lines: OutcomeLine[] = []
  if (right) lines.push(stars > 0 ? { key: 'recap.bothRight', params: { stars } } : { key: 'recap.allRight' })
  if (next === null) lines.push({ key: 'recap.lastRound' })
  else lines.push(right ? { key: 'recap.nextIn', params: { n: next } } : { key: 'recap.noStars', params: { n: next } })
  return lines
}

// --- Answers kept on this device (spec 4, "Closed mid-way"; E-2, E-6) ---
// Storage can be missing or throw (private windows); then the answers live only as long as the page.

const ANSWERS_KEY = 'our-summer.recap-answers'

/** The bit of `Storage` the answers need, so tests can pass their own. */
export type AnswerStore = Pick<Storage, 'getItem' | 'setItem'>

function browserStore(): AnswerStore | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** A due round's answers are kept per round; a replay's under its own key, so they never mix. */
export const answersKey = (slug: string, round: number | 'replay'): string => `${slug}#${round}`

function readAll(store: AnswerStore | null): Record<string, RecapAnswers> {
  try {
    const raw = store?.getItem(ANSWERS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, RecapAnswers>) : {}
  } catch {
    return {}
  }
}

export function loadAnswers(key: string, store = browserStore()): RecapAnswers {
  const kept = readAll(store)[key]
  return typeof kept === 'object' && kept !== null ? { ...kept } : {}
}

/** Keeps `answers` under `key`; empty answers forget the key. */
export function saveAnswers(key: string, answers: RecapAnswers, store = browserStore()): void {
  try {
    const others = Object.fromEntries(Object.entries(readAll(store)).filter(([k]) => k !== key))
    const next = Object.keys(answers).length === 0 ? others : { ...others, [key]: answers }
    store?.setItem(ANSWERS_KEY, JSON.stringify(next))
  } catch {
    // Not kept: a reopened recap starts over, which is fine.
  }
}
