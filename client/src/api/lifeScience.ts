import { NotFoundError, getJson } from './caseStudies'
import {
  type ContentLang,
  type LifeScienceCourseDetail,
  type LifeScienceCourseSummary,
  type LifeScienceExerciseDetail,
  type LifeScienceExerciseSummary,
  type Paginated,
} from './types'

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

type FetchExercisesOptions = FetchCoursesOptions & { ages: string[] }

export function fetchExercises({ ages, page, pageSize, lang, signal }: FetchExercisesOptions): Promise<Paginated<LifeScienceExerciseSummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), lang })
  if (ages.length > 0) params.set('age', ages.join(','))
  return getJson(`/api/life-science-exercises?${params}`, signal)
}

export async function fetchExercise(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<LifeScienceExerciseDetail> {
  const params = new URLSearchParams({ lang })
  const res = await fetch(`/api/life-science-exercises/${encodeURIComponent(slug)}?${params}`, { signal })
  if (res.status === 404) throw new NotFoundError('Exercise not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as LifeScienceExerciseDetail
}
