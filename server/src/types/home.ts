import { type AgeGroup } from './caseStudy.js'

/** The one item Home suggests (docs/specs/home-onboarding.md, "GET /api/home"). */
export type HomeSuggestion = {
  kind: 'case-study' | 'experiment'
  slug: string
  /** In the asked language, English fallback field by field. */
  title: string
  coverImageUrl: string | null
  difficulty: 1 | 2 | 3
  estimatedMinutes: number
  /** Experiments only; false for case studies. */
  needsAdult: boolean
  /** The item's own range, so the page can say it's for younger students. */
  ageGroup: AgeGroup
  matchesAgeGroup: boolean
  status: 'not_started' | 'in_progress' | 'finished'
}

export type HomeResponse = {
  ageGroup: AgeGroup | null
  /** Null only when the student has no age range or nothing is published. */
  suggestion: HomeSuggestion | null
}
