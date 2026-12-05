// Small pure helpers for the lab learning loop (docs/specs/lab-learning-loop.md).
import { type LabGoal, type RecallResult } from '../../../api/types'

/** The last goal step: the guess is asked before its first add (FR-4). */
export const lastGoalStep = (goal: LabGoal[]): number | null =>
  goal.length === 0 ? null : Math.max(...goal.map((g) => g.step))

/** Whole days from `now` to `nextDueAt` (3 or 7 after a check), at least 1. */
export function daysUntil(nextDueAt: string, now: Date): number {
  return Math.max(1, Math.round((new Date(nextDueAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
}

export const allRight = (result: RecallResult): boolean => result.results.every((r) => r.correct)

/** The stars a recall check earned (0 when none, or when they were already given). */
export const starsEarned = (result: RecallResult): number =>
  result.stars ? result.stars.awards.reduce((sum, a) => sum + a.stars, 0) : 0

// "Skip for now" is a per-browser convenience (docs/specs/lab-learning-loop.md, Decisions): it hides a due round
// until the next local day. Storage can be missing or throw (private windows); then the card simply shows again.

const SKIP_KEY = 'our-summer.recall-skipped'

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

export const localDay = (now: Date): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

function readSkips(store: SkipStore | null): Record<string, string> {
  try {
    const raw = store?.getItem(SKIP_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export function skippedToday(slug: string, round: number, now: Date, store = browserStore()): boolean {
  return readSkips(store)[`${slug}#${round}`] === localDay(now)
}

export function skipToday(slug: string, round: number, now: Date, store = browserStore()): void {
  try {
    store?.setItem(SKIP_KEY, JSON.stringify({ ...readSkips(store), [`${slug}#${round}`]: localDay(now) }))
  } catch {
    // Not stored: the card shows again on the next visit, which is fine.
  }
}
