// Port of client/src/api/home.ts on the mobile apiFetch.
import { type ContentLang, type HomeResponse } from '../shared'
import { apiFetch } from './client'

/** `GET /api/home`: the student's age range and the one item Home suggests (docs/specs/home-onboarding.md). */
export const getHome = (lang: ContentLang, signal?: AbortSignal): Promise<HomeResponse> =>
  apiFetch<HomeResponse>(`/api/home?lang=${encodeURIComponent(lang)}`, { signal })
