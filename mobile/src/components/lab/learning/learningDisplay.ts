// Small helpers for the "Remember it?" card (docs/specs/lab-learning-loop.md). The web's learningDisplay.ts keeps the
// skip in localStorage, so this one keeps it in AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage'

import { type RecallResult } from '../../../shared'

const DAY_MS = 24 * 60 * 60 * 1000

/** Whole days from `now` to `nextDueAt` (3 or 7 after a check), at least 1. */
export const daysUntil = (nextDueAt: string, now: Date): number =>
  Math.max(1, Math.round((new Date(nextDueAt).getTime() - now.getTime()) / DAY_MS))

export const allRight = (result: RecallResult): boolean => result.results.every((r) => r.correct)

/** The stars a recall check earned (0 when none, or when they were already given). */
export const starsEarned = (result: RecallResult): number => (result.stars ? result.stars.awards.reduce((sum, a) => sum + a.stars, 0) : 0)

// "Skip for now" hides a due round until the next local day, on this device. Storage that fails just shows the card again.
export const SKIP_KEY = 'our-summer.recall-skipped'

export const localDay = (now: Date): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

async function readSkips(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(SKIP_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export async function skippedToday(slug: string, round: number, now: Date): Promise<boolean> {
  return (await readSkips())[`${slug}#${round}`] === localDay(now)
}

export async function skipToday(slug: string, round: number, now: Date): Promise<void> {
  try {
    await AsyncStorage.setItem(SKIP_KEY, JSON.stringify({ ...(await readSkips()), [`${slug}#${round}`]: localDay(now) }))
  } catch {
    // Not stored: the card shows again on the next visit, which is fine.
  }
}
