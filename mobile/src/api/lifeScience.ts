// Port of client/src/api/lifeScience.ts on the mobile apiFetch.
import {
  type ContentLang,
  type ExerciseAgeRange,
  type LifeScienceCourseDetail,
  type LifeScienceCourseSummary,
  type LifeScienceExerciseDetail,
  type LifeScienceExerciseSummary,
  type Paginated,
} from '../shared'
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

type FetchExercisesOptions = FetchCoursesOptions & { age: ExerciseAgeRange | null }

/** `GET /api/life-science-exercises`: one page of exercises, of one age range or all (docs/specs/life-science-exercises.md). */
export function fetchExercises({ age, page, pageSize, lang, signal }: FetchExercisesOptions): Promise<Paginated<LifeScienceExerciseSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang, ...(age ? { age } : {}) })
  return apiFetch(`/api/life-science-exercises?${params}`, { signal })
}

/** `GET /api/life-science-exercises/:slug`: an exercise with its answer and credit; a 404 `ApiRequestError` if unknown. */
export function fetchExercise(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LifeScienceExerciseDetail> {
  const params = new URLSearchParams({ lang })
  return apiFetch(`/api/life-science-exercises/${encodeURIComponent(slug)}?${params}`, { signal })
}
