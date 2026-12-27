import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import { clock } from '../practice/tick.js'
import { slotStart, summarizeWeek, type Week, type WeekAward, weekDates, weekWindow } from '../stars/week.js'
import { type WeeklyStars } from '../types/stars.js'

/**
 * Adds active seconds, already capped, to the moment they are saved (docs/specs/mobile-achievements.md, FR-2). Runs
 * inside the save's transaction, so the attempt's time and the daily time can't disagree.
 */
export async function recordStudyTime(
  db: Pick<PoolClient, 'query'>,
  userId: number,
  seconds: number,
  at: Date,
): Promise<void> {
  if (seconds <= 0) return
  await db.query(
    `insert into study_time (user_id, slot, seconds) values ($1, $2, $3)
     on conflict (user_id, slot) do update set seconds = study_time.seconds + excluded.seconds`,
    [userId, slotStart(at), seconds],
  )
}

/** The student's week. "Finished" counts `first` awards: one per mission ever, kept when the mission is removed. */
export async function getWeekly(userId: number, week: Week, timeZone: string): Promise<WeeklyStars> {
  const dates = weekDates(week, timeZone, clock.now())
  const { from, to } = weekWindow(dates)
  const [slots, awards] = await Promise.all([
    pool.query<{ at: Date; seconds: number }>(
      'select slot as at, seconds from study_time where user_id = $1 and slot >= $2 and slot < $3',
      [userId, from, to],
    ),
    pool.query<WeekAward>(
      'select awarded_at as at, award, stars from star_award where user_id = $1 and awarded_at >= $2 and awarded_at < $3',
      [userId, from, to],
    ),
  ])
  return summarizeWeek(dates, timeZone, slots.rows, awards.rows)
}
