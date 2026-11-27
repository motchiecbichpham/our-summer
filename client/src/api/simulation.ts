import { NotFoundError } from './caseStudies'
import { SignInRequiredError } from './practice'
import { type ContentLang, type Fact, type PracticeSession, type SessionProgress, type StarResult } from './types'

export class BoardConflictError extends Error {
  readonly progress: SessionProgress
  constructor(progress: SessionProgress) {
    super('The board changed in another tab')
    this.progress = progress
  }
}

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

export async function fetchSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<PracticeSession> {
  return readJson<PracticeSession>(await fetch(`${base(slug)}?${new URLSearchParams({ lang })}`, { signal }))
}

export async function sendTick(slug: string, seconds: number): Promise<{ activeSeconds: number; boardVersion: number }> {
  return readJson(await post(`${base(slug)}/tick`, { seconds }, { keepalive: true }))
}

export type BoardSave = { boardVersion: number; board: Fact[]; seconds: number; mistakes: number }

/** `stars` comes only with the save that finished the attempt; `lang` is the language of its titles. */
export async function saveBoard(
  slug: string,
  body: BoardSave,
  lang: ContentLang = 'en',
): Promise<{ progress: SessionProgress; done: boolean; stars?: StarResult }> {
  return readJson(await post(`${base(slug)}/board?${new URLSearchParams({ lang })}`, body, { keepalive: true }))
}

export async function restartAttempt(slug: string): Promise<{ progress: SessionProgress }> {
  return readJson(await post(`${base(slug)}/restart`, {}))
}
