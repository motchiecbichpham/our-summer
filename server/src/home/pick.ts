import { type AgeGroup } from '../types/caseStudy.js'
import { type HomeSuggestion } from '../types/home.js'

export type Candidate = Omit<HomeSuggestion, 'matchesAgeGroup'>

const KIND_ORDER: Record<Candidate['kind'], number> = { experiment: 0, 'case-study': 1 }

/** Easiest first: difficulty, then minutes, then an experiment before a case study, then slug. */
export function compareEasiest(a: Candidate, b: Candidate): number {
  return (
    a.difficulty - b.difficulty ||
    a.estimatedMinutes - b.estimatedMinutes ||
    KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
    (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0)
  )
}

/**
 * The suggestion for a student in `ageGroup` (docs/specs/home-onboarding.md, "Picking the suggestion"):
 * items for their range if there are any (else every item, not matching), finished ones left out unless
 * all are finished, then the easiest. Null only when there are no candidates.
 */
export function pickSuggestion(candidates: readonly Candidate[], ageGroup: AgeGroup): HomeSuggestion | null {
  const matching = candidates.filter((c) => c.ageGroup === ageGroup)
  const matchesAgeGroup = matching.length > 0
  const pool = matchesAgeGroup ? matching : candidates
  const unfinished = pool.filter((c) => c.status !== 'finished')
  const [first] = [...(unfinished.length > 0 ? unfinished : pool)].sort(compareEasiest)
  return first ? { ...first, matchesAgeGroup } : null
}
