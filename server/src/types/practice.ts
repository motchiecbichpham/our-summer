// API response types. The client keeps a matching copy in client/src/api/types.ts.
import { type CaseStudySummary } from './caseStudy.js'

export type ProgressStatus = 'in_progress' | 'finished'

/** A student's progress on one case. Dates are ISO strings. */
export type ProgressInfo = {
  status: ProgressStatus
  startedAt: string
  lastOpenedAt: string
  finishedAt: string | null
}

export type PracticeItem = ProgressInfo & { caseStudy: CaseStudySummary }

/** `GET /api/practice`: the student's cases, newest `lastOpenedAt` first. */
export type PracticeList = {
  items: PracticeItem[]
  counts: { all: number; inProgress: number; finished: number }
}
