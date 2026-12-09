import { ProfileError } from '../../api/profile'
import { type ProgressInfo } from '../../api/types'
import { profileErrorOf, type ProfileErrorView } from '../../lib/profileRules'
import { aiLessonPath, aiPlayPath, experimentPath, labPracticePath, practicePath } from '../../lib/paths'

export const IN_PROGRESS_LIMIT = 3

/** `location.state.notice` after deleting the account; /case-studies shows a message for it. */
export const ACCOUNT_DELETED_NOTICE = 'accountDeleted'

type Named = { slug: string; name: string }
type Titled = { slug: string; title: string }

/**
 * A `GET /api/practice` item: `type` with either `caseStudy` or `experiment`. An item without `type` is read as a
 * case study (the shape before the lab shipped).
 */
export type ProfilePracticeItem = ProgressInfo &
  ({ type?: 'case_study'; caseStudy: Named } | { type: 'experiment'; experiment: Named } | { type: 'ai_lesson'; aiLesson: Titled })

export type InProgressRow = {
  key: string
  kind: 'case' | 'lab' | 'ai'
  title: string
  lastOpenedAt: string
  detailPath: string
  practicePath: string
}

export function toInProgressRow(item: ProfilePracticeItem): InProgressRow {
  if (item.type === 'ai_lesson') {
    const { slug, title } = item.aiLesson
    return {
      key: `ai:${slug}`,
      kind: 'ai',
      title,
      lastOpenedAt: item.lastOpenedAt,
      detailPath: aiLessonPath(slug),
      practicePath: aiPlayPath(slug),
    }
  }
  if (item.type === 'experiment') {
    const { slug, name } = item.experiment
    return {
      key: `experiment:${slug}`,
      kind: 'lab',
      title: name,
      lastOpenedAt: item.lastOpenedAt,
      detailPath: experimentPath(slug),
      practicePath: labPracticePath(slug),
    }
  }
  const { slug, name } = item.caseStudy
  return {
    key: `case:${slug}`,
    kind: 'case',
    title: name,
    lastOpenedAt: item.lastOpenedAt,
    detailPath: `/case-studies/${slug}`,
    practicePath: practicePath(slug),
  }
}

/** The in-progress items, most recently opened first, at most `limit`. */
export function pickInProgress(items: readonly ProfilePracticeItem[], limit = IN_PROGRESS_LIMIT): InProgressRow[] {
  return items
    .filter((item) => item.status === 'in_progress')
    .sort((a, b) => Date.parse(b.lastOpenedAt) - Date.parse(a.lastOpenedAt))
    .slice(0, limit)
    .map(toInProgressRow)
}

export { initialOf, type ProfileErrorView } from '../../lib/profileRules'

export function profileErrorView(err: unknown): ProfileErrorView {
  if (!(err instanceof ProfileError)) return { kind: 'form', message: 'profile.errServer' }
  return profileErrorOf(err.status, err.field)
}
