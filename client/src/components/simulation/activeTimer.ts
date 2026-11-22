export const SAVE_EVERY_MS = 15_000

export type TimerEnv = {
  now: () => number
  send: (seconds: number) => Promise<void>
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const two = (n: number) => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`
}

export class ActiveTimer {
  private env: TimerEnv
  private base = 0
  private countedMs = 0
  private pendingMs = 0
  private since: number | null = null
  private sinceSave = 0
  private running = false
  private front = false

  constructor(env: TimerEnv, initialSeconds = 0) {
    this.env = env
    this.base = initialSeconds
  }

  setSend(send: TimerEnv['send']) {
    this.env = { ...this.env, send }
  }

  get counting() {
    return this.since !== null
  }

  get seconds(): number {
    const live = this.since === null ? 0 : this.env.now() - this.since
    return this.base + Math.floor((this.countedMs + live) / 1000)
  }

  setRunning(running: boolean) {
    this.running = running
    this.update()
  }

  setFront(front: boolean) {
    this.front = front
    this.update()
  }

  poll() {
    this.collect()
    if (this.counting && this.sinceSave >= SAVE_EVERY_MS) void this.flush()
  }

  async flush(): Promise<void> {
    const seconds = this.take()
    if (seconds === 0) return
    try {
      await this.env.send(seconds)
    } catch {
      this.giveBack(seconds)
    }
  }

  take(): number {
    this.collect()
    this.sinceSave = 0
    const seconds = Math.floor(this.pendingMs / 1000)
    this.pendingMs -= seconds * 1000
    return seconds
  }

  giveBack(seconds: number) {
    this.pendingMs += seconds * 1000
  }

  sync(serverSeconds: number) {
    this.collect()
    this.base = serverSeconds
    this.countedMs = this.pendingMs
  }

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
