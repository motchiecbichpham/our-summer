import { SignInRequiredError } from './practice'
import { type ContentLang, type HomeResponse } from './types'

/** `GET /api/home`: the student's age range and the one item Home suggests (docs/specs/home-onboarding.md). */
export async function getHome(lang: ContentLang, signal?: AbortSignal): Promise<HomeResponse> {
  const res = await fetch(`/api/home?${new URLSearchParams({ lang })}`, { signal })
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as HomeResponse
}
