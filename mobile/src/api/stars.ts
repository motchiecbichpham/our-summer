// Port of client/src/api/stars.ts (docs/specs/achievements.md, "API"), plus the mobile page's week.
import { type ContentLang, type StarSummary, type WeeklyStars } from '../shared'
import { apiFetch } from './client'

/** `GET /api/stars`: the student's stars, level, the 8 levels and the latest awards. */
export const getStars = (lang: ContentLang, signal?: AbortSignal): Promise<StarSummary> =>
  apiFetch<StarSummary>(`/api/stars?${new URLSearchParams({ lang })}`, { signal })

/** `GET /api/stars/weekly`: one week of the student, in the phone's time zone (docs/specs/mobile-achievements.md). */
export async function getWeekly(week: 'this' | 'last', signal?: AbortSignal): Promise<WeeklyStars> {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const { data } = await apiFetch<{ data: WeeklyStars }>(`/api/stars/weekly?${new URLSearchParams({ week, tz })}`, { signal })
  return data
}
