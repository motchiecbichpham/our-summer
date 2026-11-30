// "Remember it?" timing (docs/specs/lab-learning-loop.md, BR-1 and BR-2). Pure: the db layer stores what comes out.
import { type RecallRound } from '../types/learning.js'

export const RECALL_ROUNDS = 3
const DAY_MS = 24 * 60 * 60 * 1000
/** Days from the first finish to round 1, from round 1 to round 2, and from round 2 to round 3. */
export const RECALL_GAP_DAYS = [1, 3, 7] as const

const addDays = (from: Date, days: number) => new Date(from.getTime() + days * DAY_MS)

/** Round 1: a day after the first finish. */
export const firstDueAt = (finishedAt: Date): Date => addDays(finishedAt, RECALL_GAP_DAYS[0])

/** After round `checked` is checked at `now`: when the next one is due, or null after the last. */
export function nextDueAt(checked: RecallRound, now: Date): Date | null {
  const gap = (RECALL_GAP_DAYS as readonly number[])[checked]
  return checked >= RECALL_ROUNDS || gap === undefined ? null : addDays(now, gap)
}

export type RecallState = { round: number; dueAt: Date | null }

/** The round due now (1-3), or null: none is due yet, or all are done. */
export function dueRound(state: RecallState, now: Date): RecallRound | null {
  if (state.dueAt === null || state.dueAt.getTime() > now.getTime() || state.round >= RECALL_ROUNDS) return null
  return (state.round + 1) as RecallRound
}
