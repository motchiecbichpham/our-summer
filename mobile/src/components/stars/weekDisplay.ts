// What the weekly progress page shows (docs/specs/mobile-achievements.md, sections 4 and 5). Pure, so the rounding,
// the chart's scale, the badge order and the banner's state are unit-tested.
import { badgeState, toGo, type MessageKey, type StarLevel, type StarSummary, type WeeklyStars } from '../../shared'

export type Week = 'this' | 'last'
type Day = WeeklyStars['days'][number]

const MINUTE = 60
/** The chart's top is a multiple of this many minutes, and at least one. */
const CHART_STEP_MINUTES = 30

/** The days in the API's order, Monday first. */
export const DAY_KEYS: readonly { short: MessageKey; long: MessageKey }[] = [
  { short: 'progress.day.mon', long: 'progress.day.monday' },
  { short: 'progress.day.tue', long: 'progress.day.tuesday' },
  { short: 'progress.day.wed', long: 'progress.day.wednesday' },
  { short: 'progress.day.thu', long: 'progress.day.thursday' },
  { short: 'progress.day.fri', long: 'progress.day.friday' },
  { short: 'progress.day.sat', long: 'progress.day.saturday' },
  { short: 'progress.day.sun', long: 'progress.day.sunday' },
]

/** Whole minutes, rounded down; a few seconds are never shown as nothing (BR-3). */
export const minutesText = (seconds: number): string =>
  seconds > 0 && seconds < MINUTE ? '< 1' : String(Math.floor(seconds / MINUTE))

const busiestSeconds = (days: readonly Day[]) => Math.max(0, ...days.map((d) => d.seconds))

/** The busiest day rounded up to the next 30 minutes, at least 30 (BR-6). */
export const chartTopMinutes = (days: readonly Day[]): number =>
  Math.max(1, Math.ceil(busiestSeconds(days) / (CHART_STEP_MINUTES * MINUTE))) * CHART_STEP_MINUTES

/** The bar's share of the chart's height, 0 to 1. */
export const dayRatio = (day: Day, topMinutes: number): number => day.seconds / (topMinutes * MINUTE)

/** The phone's own date, YYYY-MM-DD. */
export function localDate(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

/** The day whose minutes show first: today in this week, else the busiest one (the first of equals). */
export function highlightedDay(days: readonly Day[], week: Week, today: string): number {
  const todayIndex = week === 'this' ? days.findIndex((d) => d.date === today) : -1
  if (todayIndex >= 0) return todayIndex
  return days.findIndex((d) => d.seconds === busiestSeconds(days))
}

/** The next badge, then the earned ones (newest first), then the rest. */
export function badgeOrder(levels: readonly StarLevel[], current: number): StarLevel[] {
  const inState = (state: ReturnType<typeof badgeState>) => levels.filter((l) => badgeState(l.level, current) === state)
  return [...inState('next'), ...inState('earned').reverse(), ...inState('locked')]
}

export type Banner =
  | { kind: 'studied'; toy: StarLevel; toGo: number }
  | { kind: 'ready'; toy: StarLevel; toGo: number; isNew: boolean }
  /** The top level: no next toy, so the last one is drawn. */
  | { kind: 'all-awake'; toy: StarLevel | undefined }

const isActive = (week: WeeklyStars) => week.studySeconds > 0 || week.starsEarned > 0 || week.missionsFinished > 0

/** Always about this week, whichever week the page shows. */
export function bannerOf(stars: StarSummary, thisWeek: WeeklyStars, lastWeek: WeeklyStars): Banner {
  const toy = stars.levels.find((l) => l.level === stars.level + 1)
  if (!toy) return { kind: 'all-awake', toy: stars.levels.at(-1) }
  const next = { toy, toGo: toGo(toy, stars.total) }
  if (isActive(thisWeek)) return { kind: 'studied', ...next }
  return { kind: 'ready', ...next, isNew: stars.total === 0 && !isActive(lastWeek) }
}
