// Port of client/src/api/practice.ts (docs/specs/practice.md, "API"): what the student has started, newest first.
import { type ContentLang, type PracticeList } from '../shared'
import { apiFetch } from './client'

/** `GET /api/practice`: every item with progress (labs, AI lessons and any case study), and the tab counts. */
export const fetchPractice = (lang: ContentLang, signal?: AbortSignal): Promise<PracticeList> =>
  apiFetch<PracticeList>(`/api/practice?${new URLSearchParams({ lang })}`, { signal })
