import { getJson } from './caseStudies'
import { type ContentLang, type LifeScienceCourseSummary, type Paginated } from './types'

type FetchCoursesOptions = { page: number; pageSize: number; lang: ContentLang; signal?: AbortSignal }

export function fetchCourses({ page, pageSize, lang, signal }: FetchCoursesOptions): Promise<Paginated<LifeScienceCourseSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang })
  return getJson(`/api/life-science-courses?${params}`, signal)
}
