// The last messages the coach said, so it doesn't repeat itself. In memory, kept 2 hours:
// a restart only means the coach might repeat itself once.
import { randomBytes } from 'node:crypto'

const KEEP_MS = 2 * 60 * 60 * 1000
const MAX_ENTRIES = 5000

const log = new Map<string, { userId: number; text: string; at: number }>()

export function remember(userId: number, text: string, now = Date.now()): string {
  const id = `c_${randomBytes(6).toString('hex')}`
  log.set(id, { userId, text, at: now })
  if (log.size > MAX_ENTRIES) {
    for (const [key, entry] of log) {
      if (log.size <= MAX_ENTRIES * 0.8 && entry.at > now - KEEP_MS) break
      log.delete(key)
    }
  }
  return id
}

/** The texts for these ids, only the student's own and only recent ones. */
export function recall(userId: number, ids: readonly string[], now = Date.now()): string[] {
  return ids.flatMap((id) => {
    const entry = log.get(id)
    return entry && entry.userId === userId && entry.at > now - KEEP_MS ? [entry.text] : []
  })
}

/** Tests only. */
export function resetRecent(): void {
  log.clear()
}
