import { type HomeSuggestion } from '../api/types'
import { labPracticePath, practiceAgainPath, practicePath } from './safeNext'

/** The item's practice page: opening it creates the progress row (the activation). */
export function suggestionPath(suggestion: HomeSuggestion): string {
  const again = suggestion.status === 'finished'
  if (suggestion.kind === 'experiment') {
    const path = labPracticePath(suggestion.slug)
    return again ? `${path}?again=1` : path
  }
  return again ? practiceAgainPath(suggestion.slug) : practicePath(suggestion.slug)
}
