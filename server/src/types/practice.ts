import { type AiLessonSummary } from './aiBasics.js'
import { type CaseStudySummary } from './caseStudy.js'
import { type ExperimentSummary } from './experiment.js'

export type ProgressStatus = 'in_progress' | 'finished'

export type ProgressInfo = {
  status: ProgressStatus
  startedAt: string
  lastOpenedAt: string
  finishedAt: string | null
}

export type PracticeItemType = 'case_study' | 'experiment' | 'ai_lesson'

/** A case study, an experiment or an AI lesson the student has opened, with its progress. */
export type PracticeItem = ProgressInfo &
  (
    | { type: 'case_study'; caseStudy: CaseStudySummary }
    | { type: 'experiment'; experiment: ExperimentSummary; recallDue: boolean }
    | { type: 'ai_lesson'; aiLesson: AiLessonSummary; recallDue: boolean }
  )

export type PracticeList = {
  items: PracticeItem[]
  counts: { all: number; inProgress: number; finished: number }
}
