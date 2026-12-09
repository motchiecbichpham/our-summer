// Small pure helpers for the lab learning loop (docs/specs/lab-learning-loop.md).
import { type LabGoal } from '../../../api/types'
import { SKIP_KEY, isSkipped, withSkip } from '../../../lib/recallRules'

export { allRight, daysUntil, localDay, starsEarned } from '../../../lib/recallRules'

/** The last goal step: the guess is asked before its first add (FR-4). */
export const lastGoalStep = (goal: LabGoal[]): number | null =>
  goal.length === 0 ? null : Math.max(...goal.map((g) => g.step))

// "Skip for now" is a per-browser convenience (docs/specs/lab-learning-loop.md, Decisions): it hides a due round
// until the next local day. Storage can be missing or throw (private windows); then the card simply shows again.

/** The bit of `Storage` the skip needs, so tests can pass their own. */
export type SkipStore = Pick<Storage, 'getItem' | 'setItem'>

/** The browser's storage, or null where reading it throws. */
function browserStore(): SkipStore | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** The stored record, or null when storage is missing or throws. */
function readRaw(store: SkipStore | null): string | null {
  try {
    return store?.getItem(SKIP_KEY) ?? null
  } catch {
    return null
  }
}

export function skippedToday(slug: string, round: number, now: Date, store = browserStore()): boolean {
  return isSkipped(readRaw(store), slug, round, now)
}

export function skipToday(slug: string, round: number, now: Date, store = browserStore()): void {
  try {
    store?.setItem(SKIP_KEY, withSkip(readRaw(store), slug, round, now))
  } catch {
    // Not stored: the card shows again on the next visit, which is fine.
  }
}
