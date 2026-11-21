import { Link } from 'react-router'
import { type PracticeItem } from '../../api/types'
import { useI18n } from '../../i18n'
import { practiceAgainPath, practicePath } from '../../lib/safeNext'
import { CaseStudyCard } from '../cases'
import { Pill } from '../ui'
import { relativeTime, shortDate } from './practiceDisplay'

/** A case card with the student's progress: status pill, when they last opened or finished it, and the action. */
export function PracticeCard({ item }: { item: PracticeItem }) {
  const { t, lang } = useI18n()
  const finished = item.status === 'finished'
  const when = finished && item.finishedAt ? item.finishedAt : item.lastOpenedAt

  return (
    <CaseStudyCard
      caseStudy={item.caseStudy}
      badge={
        <Pill kind="label" tone={finished ? 'green' : 'amber'} icon={finished ? <span aria-hidden="true">✓</span> : undefined}>
          {t(finished ? 'practiceList.statusFinished' : 'practiceList.statusInProgress')}
        </Pill>
      }
      footer={
        <>
          <p className="practice-card__time">
            <time dateTime={when}>
              {finished
                ? t('practiceList.finishedOn', { date: shortDate(when, lang) })
                : t('practiceList.opened', { time: relativeTime(when, lang) })}
            </time>
          </p>
          <Link
            className={`btn ${finished ? 'btn--ghost' : 'btn--pop'} practice-card__action`}
            to={finished ? practiceAgainPath(item.caseStudy.slug) : practicePath(item.caseStudy.slug)}
          >
            {t(finished ? 'practiceList.again' : 'practiceList.continue')}
          </Link>
        </>
      }
    />
  )
}
