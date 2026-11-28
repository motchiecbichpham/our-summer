import { NotFoundError } from '../../api/caseStudies'
import { fetchCourse } from '../../api/lifeScience'
import { type ContentLang, type LifeScienceCourseDetail } from '../../api/types'

/** What one request for a course ended in; `null` while it loads. */
export type CourseLoadResult = { data: LifeScienceCourseDetail } | { notFound: true } | { error: string }

/** Loads a course and maps the outcome to a page state (spec §4 States). */
export async function loadCourse(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<CourseLoadResult> {
  try {
    return { data: await fetchCourse(slug, lang, signal) }
  } catch (err) {
    if (err instanceof NotFoundError) return { notFound: true }
    console.error(err)
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
