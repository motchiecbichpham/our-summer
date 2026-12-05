// A recap round in progress, kept on this device only (docs/specs/ai-lesson-recap.md, 4 "Closed mid-way" and E-6):
// the answers given so far and whether the player was open. Nothing is sent until both stops are answered.
import { type RecapAnswers } from './recapTimeline'

const KEY = 'our-summer.recap'

export type RecapStore = Pick<Storage, 'getItem' | 'setItem'>
/** `open`: the player was open, in `lang`. Reopened in another language, it restarts there at once (E-6). */
export type SavedRecap = { answers: RecapAnswers; open: boolean; lang: string | null }

const EMPTY: SavedRecap = { answers: {}, open: false, lang: null }

function browserStore(): RecapStore | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** One entry per lesson and round; a replay uses round 0. */
export const recapKey = (slug: string, round: number) => `${slug}#${round}`

function readAll(store: RecapStore | null): Record<string, SavedRecap> {
  try {
    const raw = store?.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, SavedRecap>) : {}
  } catch {
    return {}
  }
}

export function loadRecap(key: string, store = browserStore()): SavedRecap {
  const saved = readAll(store)[key]
  if (!saved || typeof saved.answers !== 'object' || saved.answers === null) return EMPTY
  return { answers: { ...saved.answers }, open: saved.open === true, lang: typeof saved.lang === 'string' ? saved.lang : null }
}

/** Saves the entry; `null` forgets it (the round was sent). */
export function saveRecap(key: string, value: SavedRecap | null, store = browserStore()): void {
  const rest = Object.fromEntries(Object.entries(readAll(store)).filter(([k]) => k !== key))
  try {
    store?.setItem(KEY, JSON.stringify(value === null ? rest : { ...rest, [key]: value }))
  } catch {
    // Not stored: a reopened recap starts again from the beginning, which is fine.
  }
}
