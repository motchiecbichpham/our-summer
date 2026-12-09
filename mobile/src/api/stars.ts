// Port of client/src/api/stars.ts (docs/specs/achievements.md, "API").
import { type ContentLang, type StarSummary } from '../shared'
import { apiFetch } from './client'

/** `GET /api/stars`: the student's stars, level, the 8 levels and the latest awards. */
export const getStars = (lang: ContentLang, signal?: AbortSignal): Promise<StarSummary> =>
  apiFetch<StarSummary>(`/api/stars?${new URLSearchParams({ lang })}`, { signal })
