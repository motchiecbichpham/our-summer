// The line under a checked "Remember it?" round, for the text form and Pin's recap alike.
import { type RecallResult } from '../../../api/types'
import { type Translate } from '../../../i18n/languages'
import { allRight, daysUntil, starsEarned } from './learningDisplay'

export function recallOutcome(t: Translate, r: RecallResult, now: Date): string {
  const stars = starsEarned(r)
  if (r.nextDueAt === null) return stars > 0 ? t('learn.allRightLast', { stars }) : t('learn.lastCheck')
  const n = daysUntil(r.nextDueAt, now)
  return allRight(r) && stars > 0 ? t('learn.allRightNext', { stars, n }) : t('learn.notAllNext', { n })
}
