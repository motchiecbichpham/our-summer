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
