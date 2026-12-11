// Port of client/src/api/coach.ts: the coach setting Pin's on/off switch saves (docs/specs/practice-coach.md). The lab
// has no server rewording yet, so the lab screen never asks `/coach` for words.
import { apiFetch } from './client'

/** `PATCH /api/practice/settings`: the saved value. */
export async function saveCoachSetting(coachEnabled: boolean): Promise<boolean> {
  const body = await apiFetch<{ coachEnabled: boolean }>('/api/practice/settings', { method: 'PATCH', body: { coachEnabled } })
  return body.coachEnabled
}
