// The pure rules of the "Remember it?" card (docs/specs/lab-learning-loop.md), shared with the mobile app. Where the
// skip is stored (the browser, the device) is each app's own adapter; these work on the stored string.
import { type RecallResult } from '../api/types'

const DAY_MS = 24 * 60 * 60 * 1000

/** Whole days from `now` to `nextDueAt` (3 or 7 after a check), at least 1. */
export function daysUntil(nextDueAt: string, now: Date): number {
  return Math.max(1, Math.round((new Date(nextDueAt).getTime() - now.getTime()) / DAY_MS))
}

export const allRight = (result: RecallResult): boolean => result.results.every((r) => r.correct)

/** The stars a recall check earned (0 when none, or when they were already given). */
export const starsEarned = (result: RecallResult): number =>
  result.stars ? result.stars.awards.reduce((sum, a) => sum + a.stars, 0) : 0

/** Where "Skip for now" is kept, in each app's storage. */
export const SKIP_KEY = 'our-summer.recall-skipped'

export const localDay = (now: Date): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

function parseSkips(raw: string | null | undefined): Record<string, string> {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

/** Whether the stored record says this lab's round was skipped on `now`'s local day. */
export function isSkipped(raw: string | null | undefined, slug: string, round: number, now: Date): boolean {
  return parseSkips(raw)[`${slug}#${round}`] === localDay(now)
}

/** The stored record with this lab's round skipped today; unreadable input starts a new record. */
export function withSkip(raw: string | null | undefined, slug: string, round: number, now: Date): string {
  return JSON.stringify({ ...parseSkips(raw), [`${slug}#${round}`]: localDay(now) })
}
