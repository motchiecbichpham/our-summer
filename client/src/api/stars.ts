import { SignInRequiredError } from './practice'
import { type ContentLang, type StarSummary } from './types'

/** `GET /api/stars`: the student's stars, level, the 8 levels and the latest awards. */
export async function getStars(lang: ContentLang, signal?: AbortSignal): Promise<StarSummary> {
  const res = await fetch(`/api/stars?${new URLSearchParams({ lang })}`, { signal })
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as StarSummary
}
