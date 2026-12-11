import { useCallback } from 'react'

import { fetchCourses } from '../../api/lifeScience'
import { type ContentLang, type LifeScienceCourseSummary } from '../../shared'
import { LIST_PAGE_SIZE, usePagedList, type PagedListState } from '../lists/usePagedList'

/** The web list's page size, 12. */
export const COURSES_PAGE_SIZE = LIST_PAGE_SIZE

export type CourseListState = PagedListState<LifeScienceCourseSummary>

/** The courses in `lang`, 12 a page; `loadMore` appends the next page, a new `lang` or `reload` starts over. */
export function useCourseList(lang: ContentLang): { state: CourseListState; loadMore: () => void; reload: () => void } {
  const fetchPage = useCallback(
    (page: number, signal: AbortSignal) => fetchCourses({ page, pageSize: COURSES_PAGE_SIZE, lang, signal }),
    [lang],
  )
  return usePagedList(lang, fetchPage)
}
