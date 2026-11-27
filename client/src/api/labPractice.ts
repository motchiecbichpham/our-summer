import { NotFoundError } from './caseStudies'
import { SignInRequiredError } from './practice'
import { type ContentLang, type LabFact, type LabProgress, type LabSession, type ProgressInfo, type StarResult } from './types'

export class BenchConflictError extends Error {
  readonly progress: LabProgress
  constructor(progress: LabProgress) {
    super('The bench changed in another tab')
    this.progress = progress
  }
}

export class LabNotStartedError extends Error {}

async function readJson<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (res.status === 404) throw new NotFoundError('Experiment not found')
  if (res.status === 409) {
    const body = (await res.json().catch(() => ({}))) as { progress?: LabProgress }
    if (body.progress) throw new BenchConflictError(body.progress)
    throw new LabNotStartedError('Experiment not started')
  }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

const base = (slug: string) => `/api/lab-practice/${encodeURIComponent(slug)}`

const post = (url: string, body: unknown, init: RequestInit = {}) =>
  fetch(url, { ...init, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export async function startLab(slug: string, signal?: AbortSignal): Promise<ProgressInfo> {
  return readJson(await post(`${base(slug)}/start`, {}, { signal }))
}

export async function fetchLabSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LabSession> {
  return readJson(await fetch(`${base(slug)}/session?${new URLSearchParams({ lang })}`, { signal }))
}

export async function sendLabTick(slug: string, seconds: number): Promise<{ activeSeconds: number; benchVersion: number }> {
  return readJson(await post(`${base(slug)}/session/tick`, { seconds }, { keepalive: true }))
}

export type BenchSave = { benchVersion: number; bench: LabFact[]; seconds: number }

/** `stars` comes only with the save that finished the attempt; `lang` is the language of its titles. */
export async function saveBench(
  slug: string,
  body: BenchSave,
  lang: ContentLang = 'en',
): Promise<{ progress: LabProgress; done: boolean; stars?: StarResult }> {
  return readJson(await post(`${base(slug)}/session/bench?${new URLSearchParams({ lang })}`, body, { keepalive: true }))
}

export async function restartLab(slug: string): Promise<{ progress: LabProgress }> {
  return readJson(await post(`${base(slug)}/session/restart`, {}))
}
