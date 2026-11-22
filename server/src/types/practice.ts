import { type CaseStudySummary } from './caseStudy.js'

export type ProgressStatus = 'in_progress' | 'finished'

export type ProgressInfo = {
  status: ProgressStatus
  startedAt: string
  lastOpenedAt: string
  finishedAt: string | null
}

export type PracticeItem = ProgressInfo & { caseStudy: CaseStudySummary }

export type PracticeList = {
  items: PracticeItem[]
  counts: { all: number; inProgress: number; finished: number }
}
