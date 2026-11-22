import { NotFoundError } from './caseStudies'
import { type ContentLang, type PracticeList, type ProgressInfo } from './types'

export class SignInRequiredError extends Error {}

async function readJson<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (res.status === 404) throw new NotFoundError('Case study not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

export async function fetchPractice(lang: ContentLang, signal?: AbortSignal): Promise<PracticeList> {
  const res = await fetch(`/api/practice?${new URLSearchParams({ lang })}`, { signal })
  return readJson<PracticeList>(res)
}

export async function startPractice(slug: string, signal?: AbortSignal): Promise<ProgressInfo> {
  const res = await fetch(`/api/practice/${encodeURIComponent(slug)}/start`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  return readJson<ProgressInfo>(res)
}
