import { type AgeGroup } from './caseStudy.js'

export const LIFE_SCIENCE_TOPICS = ['plants', 'animals', 'human_body', 'ecosystems_life_cycles'] as const
export type LifeScienceTopic = (typeof LIFE_SCIENCE_TOPICS)[number]

/** One course on the Life Science list (docs/specs/life-science-list.md). */
export type LifeScienceCourseSummary = {
  id: number
  slug: string
  name: string
  shortDescription: string
  coverImage: { url: string; alt: string }
  topic: LifeScienceTopic
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  lessonCount: number
}

/** One lesson of a course, numbered from 1 in seed order. */
export type LifeScienceLesson = { position: number; title: string }

/** A course on its detail page (docs/specs/life-science-course-detail.md). */
export type LifeScienceCourseDetail = Omit<LifeScienceCourseSummary, 'lessonCount'> & { lessons: LifeScienceLesson[] }

export const EXERCISE_TOPICS = [...LIFE_SCIENCE_TOPICS, 'living_things'] as const
export type ExerciseTopic = (typeof EXERCISE_TOPICS)[number]

export const EXERCISE_AGE_RANGES = ['3-5', '6-8', '9-10', '11-12'] as const
export type ExerciseAgeRange = (typeof EXERCISE_AGE_RANGES)[number]

export const EXERCISE_KINDS = [
  'match', 'choose', 'move', 'order', 'outdoor', 'count', 'riddle', 'draw', 'quiz',
  'sort', 'hands_on', 'investigate', 'think', 'compare', 'fill_gaps', 'calculate',
] as const
export type ExerciseKind = (typeof EXERCISE_KINDS)[number]

/** The book behind an exercise. `adapted`: it follows the book closely, so the licence requires the credit. */
export type ExerciseCredit = {
  title: string
  people: string
  licence: string
  licenceUrl: string
  sourceUrl: string
  adapted: boolean
}

/** One exercise on the list (docs/specs/life-science-exercises.md). Its difficulty is within its age range. */
export type LifeScienceExerciseSummary = {
  id: number
  slug: string
  name: string
  task: string
  coverImage: { url: string; alt: string }
  topic: ExerciseTopic
  ageRange: ExerciseAgeRange
  difficulty: number
  kind: ExerciseKind
  /** Only for the investigations, which take a set time. */
  durationMinutes: number | null
}

/** A question the child answers on the page. `correct`: the right options by position. `accept`: the best answer first. */
export type ExerciseQuestion =
  | { type: 'choice'; prompt: string; options: string[]; correct: number[] }
  | { type: 'text'; prompt: string; accept: string[] }

export type LifeScienceExerciseDetail = LifeScienceExerciseSummary & {
  answer: string
  credit: ExerciseCredit
  questions: ExerciseQuestion[]
}
