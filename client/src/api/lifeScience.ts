import { NotFoundError, getJson } from './caseStudies'
import { type ContentLang, type LifeScienceCourseDetail, type LifeScienceCourseSummary, type Paginated } from './types'

type FetchCoursesOptions = { page: number; pageSize: number; lang: ContentLang; signal?: AbortSignal }

export function fetchCourses({ page, pageSize, lang, signal }: FetchCoursesOptions): Promise<Paginated<LifeScienceCourseSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang })
  return getJson(`/api/life-science-courses?${params}`, signal)
}

export async function fetchCourse(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LifeScienceCourseDetail> {
  const params = new URLSearchParams({ lang })
  const res = await fetch(`/api/life-science-courses/${encodeURIComponent(slug)}?${params}`, { signal })
  if (res.status === 404) throw new NotFoundError('Course not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as LifeScienceCourseDetail
}
