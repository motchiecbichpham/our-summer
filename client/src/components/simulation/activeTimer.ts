// Counts the time a student spends on the mission while the page is in front of them, and sends it
// to the server: every 15 s, when the timer pauses, and on demand (with each action).
// No React and no DOM here, so it can be tested with a fake clock. `useActiveTimer` wires it to the page.

export const SAVE_EVERY_MS = 15_000

export type TimerEnv = {
  /** Milliseconds, e.g. performance.now() */
  now: () => number
  /** Sends counted seconds; rejects when the save failed (the seconds are kept for the next save) */
  send: (seconds: number) => Promise<void>
}

/** "12:48", or "1:02:48" past one hour. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const two = (n: number) => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`
}

export class ActiveTimer {
  private env: TimerEnv
  /** The seconds the server holds */
  private base = 0
  /** Counted since `base` was set, sent or not */
  private countedMs = 0
  /** Counted and not sent yet */
  private pendingMs = 0
  /** When the current counting stretch began, or null while paused */
  private since: number | null = null
  private sinceSave = 0
  private running = false
  private front = false

  constructor(env: TimerEnv, initialSeconds = 0) {
    this.env = env
    this.base = initialSeconds
  }

  /** Replaces how seconds are sent (e.g. when the page's save function changes). */
  setSend(send: TimerEnv['send']) {
    this.env = { ...this.env, send }
  }

  get counting() {
    return this.since !== null
  }

  /** The time to show, in whole seconds. */
  get seconds(): number {
    const live = this.since === null ? 0 : this.env.now() - this.since
    return this.base + Math.floor((this.countedMs + live) / 1000)
  }

  /** Whether the mission is under way (intro done, not finished). */
  setRunning(running: boolean) {
    this.running = running
    this.update()
  }

  /** Whether the page is visible and its window has focus. */
  setFront(front: boolean) {
    this.front = front
    this.update()
  }

  /** Call about once a second: saves every 15 s of counting. */
  poll() {
    this.collect()
    if (this.counting && this.sinceSave >= SAVE_EVERY_MS) void this.flush()
  }

  /** Sends the whole seconds counted since the last save. Failed seconds stay for the next save. */
  async flush(): Promise<void> {
    const seconds = this.take()
    if (seconds === 0) return
    try {
      await this.env.send(seconds)
    } catch {
      this.giveBack(seconds)
    }
  }

  /** Takes the whole seconds counted since the last save, to send with an action. */
  take(): number {
    this.collect()
    this.sinceSave = 0
    const seconds = Math.floor(this.pendingMs / 1000)
    this.pendingMs -= seconds * 1000
    return seconds
  }

  /** Puts back seconds whose save failed. */
  giveBack(seconds: number) {
    this.pendingMs += seconds * 1000
  }

  /** The server's time after a save: shows it plus what is still unsent. */
  sync(serverSeconds: number) {
    this.collect()
    this.base = serverSeconds
    this.countedMs = this.pendingMs
  }

  /** Starts over from `seconds`, dropping anything unsent (a new attempt, or a reload from the server). */
  reset(seconds: number) {
    this.base = seconds
    this.countedMs = 0
    this.pendingMs = 0
    this.sinceSave = 0
    if (this.since !== null) this.since = this.env.now()
  }

  private collect() {
    if (this.since === null) return
    const now = this.env.now()
    const ms = now - this.since
    this.countedMs += ms
    this.pendingMs += ms
    this.sinceSave += ms
    this.since = now
  }

  private update() {
    const shouldCount = this.running && this.front
    if (shouldCount && this.since === null) {
      this.since = this.env.now()
    } else if (!shouldCount && this.since !== null) {
      this.collect()
      this.since = null
      void this.flush()
    }
  }
}
