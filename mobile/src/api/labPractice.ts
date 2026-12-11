// Port of client/src/api/labPractice.ts on the mobile apiFetch (docs/specs/experiment-practice.md, "API"). Errors stay
// `ApiRequestError` (404 for an unknown experiment), except a stale save's 409, which becomes the shared
// `BenchConflictError` with the saved progress, as on the web.
import {
  BenchConflictError,
  type BenchSave,
  type BenchSaveResult,
  type ContentLang,
  type LabProgress,
  type LabSession,
  type ProgressInfo,
} from '../shared'
import { ApiRequestError, apiFetch } from './client'

const CONFLICT = 409

const base = (slug: string) => `/api/lab-practice/${encodeURIComponent(slug)}`
const langQuery = (lang: ContentLang) => `?${new URLSearchParams({ lang })}`

export function startLab(slug: string, signal?: AbortSignal): Promise<ProgressInfo> {
  return apiFetch(`${base(slug)}/start`, { method: 'POST', body: {}, signal })
}

export function fetchLabSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LabSession> {
  return apiFetch(`${base(slug)}/session${langQuery(lang)}`, { signal })
}

export function sendLabTick(slug: string, seconds: number): Promise<{ activeSeconds: number; benchVersion: number }> {
  return apiFetch(`${base(slug)}/session/tick`, { method: 'POST', body: { seconds } })
}

const savedProgressOf = (err: unknown): LabProgress | null => {
  if (!(err instanceof ApiRequestError) || err.status !== CONFLICT) return null
  const body = err.body as { progress?: LabProgress } | null
  return body?.progress ?? null
}

/** `stars` comes only with the save that finished the attempt; a stale save throws `BenchConflictError`. */
export async function saveBench(slug: string, body: BenchSave, lang: ContentLang): Promise<BenchSaveResult> {
  try {
    return await apiFetch<BenchSaveResult>(`${base(slug)}/session/bench${langQuery(lang)}`, { method: 'POST', body })
  } catch (err) {
    const progress = savedProgressOf(err)
    throw progress ? new BenchConflictError(progress) : err
  }
}

export function restartLab(slug: string): Promise<{ progress: LabProgress }> {
  return apiFetch(`${base(slug)}/session/restart`, { method: 'POST', body: {} })
}
