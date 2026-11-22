type Window = { count: number; resetAt: number }
type Limit = { max: number; windowMs: number }

const MINUTE = 60 * 1000
export const LIMITS = {
  signInEmail: { max: 5, windowMs: 15 * MINUTE },
  signInIp: { max: 30, windowMs: 15 * MINUTE },
  signUpIp: { max: 10, windowMs: 60 * MINUTE },
  coachUser: { max: 6, windowMs: MINUTE },
  coachAttempt: { max: 40, windowMs: 12 * 60 * MINUTE },
  coachGlobal: { max: 300, windowMs: MINUTE },
} satisfies Record<string, Limit>

export type LimitName = keyof typeof LIMITS

const windows = new Map<string, Window>()
let lastSweep = 0

function sweep(now: number) {
  if (now - lastSweep < MINUTE) return
  lastSweep = now
  for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key)
}

function current(name: LimitName, key: string, now: number): Window | undefined {
  const w = windows.get(`${name}:${key}`)
  return w && w.resetAt > now ? w : undefined
}

export function retryAfter(name: LimitName, key: string, now = Date.now()): number {
  sweep(now)
  const w = current(name, key, now)
  return w && w.count >= LIMITS[name].max ? Math.ceil((w.resetAt - now) / 1000) : 0
}

export function hit(name: LimitName, key: string, now = Date.now()): void {
  const w = current(name, key, now)
  if (w) w.count += 1
  else windows.set(`${name}:${key}`, { count: 1, resetAt: now + LIMITS[name].windowMs })
}

export function clear(name: LimitName, key: string): void {
  windows.delete(`${name}:${key}`)
}

export function resetRateLimits(): void {
  windows.clear()
  lastSweep = 0
}
