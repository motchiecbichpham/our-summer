// What the Achievements page and the completion dialog show, from the stars API (docs/specs/achievements.md).
// Pure, so the bar maths and the celebration steps are unit-tested.
import { type StarAwardKind, type StarLevel, type StarResult } from '../../api/types'
import { type MessageKey } from '../../i18n/messages'

/** The label of each kind of award, in the recent list and the celebration. */
export const AWARD_KEYS: Record<StarAwardKind, MessageKey> = {
  first: 'stars.award.first',
  clean: 'stars.award.clean',
  faster: 'stars.award.faster',
  recall: 'stars.award.recall',
}

export type BadgeState = 'earned' | 'next' | 'locked'

export const badgeState = (level: number, current: number): BadgeState =>
  level <= current ? 'earned' : level === current + 1 ? 'next' : 'locked'

/** A progress bar: `value` of `max`, as `role="progressbar"` reads it. */
export type Bar = { value: number; max: number }

/** The share of a bar that's filled, 0 to 1. */
export const barRatio = ({ value, max }: Bar): number => (max <= 0 ? 1 : Math.min(1, Math.max(0, value / max)))

const minOf = (levels: readonly StarLevel[], level: number) => levels.find((l) => l.level === level)?.minStars ?? 0

/** The level a total reaches: the highest whose threshold it meets (the server's `levelFor`). */
export function levelFor(total: number, levels: readonly StarLevel[]): number {
  let level = 1
  for (const l of levels) if (total >= l.minStars && l.level > level) level = l.level
  return level
}

export type LevelProgress = {
  /** The bar within the current level: stars since its threshold, of the gap to the next. */
  bar: Bar
  next: StarLevel
  toGo: number
}

/** Progress within the current level, or null at the top level ("The whole toy box is awake!"). */
export function levelProgress(total: number, levels: readonly StarLevel[]): LevelProgress | null {
  const current = levelFor(total, levels)
  const next = levels.find((l) => l.level === current + 1)
  if (!next) return null
  const min = minOf(levels, current)
  return { bar: { value: total - min, max: next.minStars - min }, next, toGo: next.minStars - total }
}

/**
 * A badge's bar: none once earned; for the next level, progress within the current one; for a further level,
 * overall progress (`total / min_stars`), so even far badges move a little after every mission.
 */
export function badgeBar(badge: StarLevel, total: number, levels: readonly StarLevel[]): Bar | null {
  const current = levelFor(total, levels)
  const state = badgeState(badge.level, current)
  if (state === 'earned') return null
  if (state === 'next') {
    const min = minOf(levels, current)
    return { value: total - min, max: badge.minStars - min }
  }
  return { value: total, max: badge.minStars }
}

export const toGo = (badge: StarLevel, total: number): number => Math.max(0, badge.minStars - total)

// --- The celebration in the completion dialog ---

export type Celebration =
  /** A replay that didn't improve: one calm line and the level bar, no animation. */
  | { kind: 'none'; level: number; final: LevelProgress | null }
  | {
      kind: 'stars'
      earned: number
      level: number
      /** The bar fills from `from` to `final.bar` within the same level. */
      from: Bar
      final: LevelProgress | null
    }
  | {
      kind: 'level-up'
      earned: number
      /** Only the highest new level is shown, even after a double level-up. */
      level: number
      toy: StarLevel
      /** The old level's bar fills from `from` to the end, then restarts at the new level's range. */
      from: Bar
      final: LevelProgress | null
    }

export function celebrationOf(result: StarResult, levels: readonly StarLevel[]): Celebration {
  const earned = result.totalAfter - result.totalBefore
  const final = levelProgress(result.totalAfter, levels)
  if (result.awards.length === 0 || earned <= 0) return { kind: 'none', level: result.levelAfter, final }
  const before = levelProgress(result.totalBefore, levels)
  const from = before?.bar ?? { value: 0, max: 0 }
  const toy = levels.find((l) => l.level === result.levelAfter)
  if (result.levelAfter > result.levelBefore && toy) {
    return { kind: 'level-up', earned, level: result.levelAfter, toy, from, final }
  }
  return { kind: 'stars', earned, level: result.levelAfter, from, final }
}

/** Award line `i` appears once the count-up reaches `steps[i]`: the running sum up to and including it. */
export const awardSteps = (result: StarResult): number[] => {
  let sum = 0
  return result.awards.map((a) => (sum += a.stars))
}
