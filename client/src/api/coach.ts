// The mission coach's API. See docs/specs/practice-coach.md.
import { SignInRequiredError } from './practice'
import { type CoachReply, type CoachRequest } from './types'

const post = (url: string, method: 'POST' | 'PATCH', body: unknown, signal?: AbortSignal) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })

/** One coach message. Any failure is a template: the coach never shows an error. */
export async function askCoach(slug: string, body: CoachRequest, signal?: AbortSignal): Promise<CoachReply> {
  try {
    const res = await post(`/api/practice/${encodeURIComponent(slug)}/coach`, 'POST', body, signal)
    if (!res.ok) return { source: 'template' }
    return (await res.json()) as CoachReply
  } catch {
    return { source: 'template' }
  }
}

/** Turns the coach on or off for the student, on every device. */
export async function saveCoachSetting(coachEnabled: boolean): Promise<boolean> {
  const res = await post('/api/practice/settings', 'PATCH', { coachEnabled })
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { coachEnabled: boolean }).coachEnabled
}
