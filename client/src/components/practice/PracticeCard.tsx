import { Link } from 'react-router'
import { type PracticeItem } from '../../api/types'
import { useI18n } from '../../i18n'
import { CaseStudyCard } from '../caseStudies'
import { ExperimentCard } from '../lab'
import { Pill } from '../ui'
import { practiceItemLinks, relativeTime, shortDate } from './practiceDisplay'

export function PracticeCard({ item }: { item: PracticeItem }) {
  const { t, lang } = useI18n()
  const finished = item.status === 'finished'
  const when = finished && item.finishedAt ? item.finishedAt : item.lastOpenedAt
  const links = practiceItemLinks(item)

  const badge = (
    <Pill kind="label" tone={finished ? 'green' : 'amber'} icon={finished ? <span aria-hidden="true">✓</span> : undefined}>
      {t(finished ? 'practiceList.statusFinished' : 'practiceList.statusInProgress')}
    </Pill>
  )
  const footer = (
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
        to={finished ? links.again : links.practice}
      >
        {t(finished ? (item.type === 'experiment' ? 'labCta.again' : 'practiceList.again') : 'practiceList.continue')}
      </Link>
    </>
  )

  return item.type === 'experiment' ? (
    <ExperimentCard experiment={item.experiment} badge={badge} footer={footer} />
  ) : (
    <CaseStudyCard caseStudy={item.caseStudy} badge={badge} footer={footer} />
  )
}
