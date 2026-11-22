import { SignInRequiredError } from './practice'
import { type CoachReply, type CoachRequest } from './types'

const post = (url: string, method: 'POST' | 'PATCH', body: unknown, signal?: AbortSignal) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })

export async function askCoach(slug: string, body: CoachRequest, signal?: AbortSignal): Promise<CoachReply> {
  try {
    const res = await post(`/api/practice/${encodeURIComponent(slug)}/coach`, 'POST', body, signal)
    if (!res.ok) return { source: 'template' }
    return (await res.json()) as CoachReply
  } catch {
    return { source: 'template' }
  }
}

export async function saveCoachSetting(coachEnabled: boolean): Promise<boolean> {
  const res = await post('/api/practice/settings', 'PATCH', { coachEnabled })
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { coachEnabled: boolean }).coachEnabled
}
