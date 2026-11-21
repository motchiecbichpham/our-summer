import { NotFoundError } from './caseStudies'
import { SignInRequiredError } from './practice'
import { type ContentLang, type Fact, type PracticeSession, type SessionProgress } from './types'

/** `409` from a board save: another tab saved first. Holds the saved progress to reload. */
export class BoardConflictError extends Error {
  readonly progress: SessionProgress
  constructor(progress: SessionProgress) {
    super('The board changed in another tab')
    this.progress = progress
  }
}

/** `409` without progress: the mission wasn't started (no progress row). */
export class NotStartedError extends Error {}

async function readJson<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (res.status === 404) throw new NotFoundError('Case study not found')
  if (res.status === 409) {
    const body = (await res.json().catch(() => ({}))) as { progress?: SessionProgress }
    if (body.progress) throw new BoardConflictError(body.progress)
    throw new NotStartedError('Mission not started')
  }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

const base = (slug: string) => `/api/practice/${encodeURIComponent(slug)}/session`

const post = (url: string, body: unknown, init: RequestInit = {}) =>
  fetch(url, { ...init, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

/** The case, its devices, start and goal facts, and the student's progress, in `lang`. */
export async function fetchSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<PracticeSession> {
  return readJson<PracticeSession>(await fetch(`${base(slug)}?${new URLSearchParams({ lang })}`, { signal }))
}

/** Sends the seconds counted since the last save. `keepalive` lets it finish when the tab closes. */
export async function sendTick(slug: string, seconds: number): Promise<{ activeSeconds: number; boardVersion: number }> {
  return readJson(await post(`${base(slug)}/tick`, { seconds }, { keepalive: true }))
}

export type BoardSave = { boardVersion: number; board: Fact[]; seconds: number; mistakes: number }

/** Saves the board after an action. Throws BoardConflictError when another tab saved first. */
export async function saveBoard(slug: string, body: BoardSave): Promise<{ progress: SessionProgress; done: boolean }> {
  return readJson(await post(`${base(slug)}/board`, body, { keepalive: true }))
}

/** Starts a new attempt: the start board, 0 seconds, 0 mistakes. */
export async function restartAttempt(slug: string): Promise<{ progress: SessionProgress }> {
  return readJson(await post(`${base(slug)}/restart`, {}))
}
