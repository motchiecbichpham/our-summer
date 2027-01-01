import { NotFoundError } from '../../api/caseStudies'
import { fetchExercise } from '../../api/lifeScience'
import { type ContentLang, type LifeScienceExerciseDetail } from '../../api/types'

/** What one request for an exercise ended in; `null` while it loads. */
export type ExerciseLoadResult = { data: LifeScienceExerciseDetail } | { notFound: true } | { error: string }

export async function loadExercise(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<ExerciseLoadResult> {
  try {
    return { data: await fetchExercise(slug, lang, signal) }
  } catch (err) {
    if (err instanceof NotFoundError) return { notFound: true }
    console.error(err)
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
