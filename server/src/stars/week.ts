// A student's week (docs/specs/mobile-achievements.md, BR-1 and BR-3): Monday to Sunday in the phone's time zone.
// Pure: the db layer reads the rows around the week, and each one is put on its local day here.
import { type WeeklyStars } from '../types/stars.js'

export const WEEKS = ['this', 'last'] as const
export type Week = (typeof WEEKS)[number]

const DAYS_IN_WEEK = 7
const DAY_MS = 24 * 60 * 60 * 1000
/** Study time is stored per quarter of an hour: every time zone's midnight falls on one. */
const SLOT_MS = 15 * 60 * 1000
/** Letters first, so an offset ("+07:00", which Intl also takes) is refused. */
const ZONE_NAME = /^[A-Za-z][A-Za-z0-9_+/-]*$/

/** An IANA time zone name, such as "Europe/Paris". */
export function isTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !ZONE_NAME.test(value)) return false
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const slotStart = (at: Date): Date => new Date(Math.floor(at.getTime() / SLOT_MS) * SLOT_MS)

/** Gives a moment's date (YYYY-MM-DD) in a time zone. */
function localDates(timeZone: string): (at: Date) => string {
  const format = new Intl.DateTimeFormat('en', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
  return (at) => {
    const parts = Object.fromEntries(format.formatToParts(at).map((p) => [p.type, p.value]))
    return `${parts.year}-${parts.month}-${parts.day}`
  }
}

const utcMidnight = (date: string) => new Date(`${date}T00:00:00Z`)
const addDays = (date: string, days: number) =>
  new Date(utcMidnight(date).getTime() + days * DAY_MS).toISOString().slice(0, 10)

/** The 7 dates of this week or last week, Monday first. */
export function weekDates(week: Week, timeZone: string, now: Date): string[] {
  const today = localDates(timeZone)(now)
  const sinceMonday = (utcMidnight(today).getUTCDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK
  const monday = addDays(today, -sinceMonday - (week === 'last' ? DAYS_IN_WEEK : 0))
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDays(monday, i))
}

/** Moments that surely hold the whole week in any time zone (offsets stay within a day of UTC). */
export const weekWindow = (dates: readonly string[]): { from: Date; to: Date } => {
  const monday = utcMidnight(dates[0] as string).getTime()
  return { from: new Date(monday - DAY_MS), to: new Date(monday + (DAYS_IN_WEEK + 1) * DAY_MS) }
}

export type TimeSlot = { at: Date; seconds: number }
export type WeekAward = { at: Date; award: string; stars: number }

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)

/** Adds up the rows that fall on the week's local days; the others are left out. */
export function summarizeWeek(
  dates: readonly string[],
  timeZone: string,
  slots: readonly TimeSlot[],
  awards: readonly WeekAward[],
): WeeklyStars {
  const dateOf = localDates(timeZone)
  const dated = slots.map((s) => ({ date: dateOf(s.at), seconds: s.seconds }))
  const days = dates.map((date) => ({ date, seconds: sum(dated.filter((s) => s.date === date).map((s) => s.seconds)) }))
  const earned = awards.filter((a) => dates.includes(dateOf(a.at)))
  return {
    weekStart: dates[0] as string,
    studySeconds: sum(days.map((d) => d.seconds)),
    starsEarned: sum(earned.map((a) => a.stars)),
    missionsFinished: earned.filter((a) => a.award === 'first').length,
    days,
  }
}
