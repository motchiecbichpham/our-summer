// Port of client/src/api/lifeScience.ts on the mobile apiFetch.
import { type ContentLang, type LifeScienceCourseDetail, type LifeScienceCourseSummary, type Paginated } from '../shared'
import { apiFetch } from './client'

type FetchCoursesOptions = { page: number; pageSize: number; lang: ContentLang; signal?: AbortSignal }

/** `GET /api/life-science-courses`: one page of published courses (docs/specs/life-science-list.md). */
export function fetchCourses({ page, pageSize, lang, signal }: FetchCoursesOptions): Promise<Paginated<LifeScienceCourseSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang })
  return apiFetch(`/api/life-science-courses?${params}`, { signal })
}

/** `GET /api/life-science-courses/:slug`: a course and its lessons; rejects with a 404 `ApiRequestError` if unknown. */
export function fetchCourse(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LifeScienceCourseDetail> {
  const params = new URLSearchParams({ lang })
  return apiFetch(`/api/life-science-courses/${encodeURIComponent(slug)}?${params}`, { signal })
}
