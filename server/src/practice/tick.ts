// The wall-clock cap on active time, shared by the case simulation and the lab: a client can't add more seconds
// than really passed since its last tick, plus a little slack for network delay.

/** The server's clock. Tests replace `now` to move time forward. */
export const clock = { now: () => new Date() }

export const TICK_SLACK_SECONDS = 2

export function cappedSeconds(sent: number, lastTickAt: Date | null, now: Date): number {
  if (!lastTickAt) return sent
  const wall = Math.max(0, Math.floor((now.getTime() - lastTickAt.getTime()) / 1000))
  return Math.min(sent, wall + TICK_SLACK_SECONDS)
}
