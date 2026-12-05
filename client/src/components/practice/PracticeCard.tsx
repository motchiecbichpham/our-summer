import { Link } from 'react-router'
import { type PracticeItem } from '../../api/types'
import { useI18n } from '../../i18n'
import { AiLessonCard } from '../aiBasics/AiLessonCard'
import { CaseStudyCard } from '../caseStudies'
import { ExperimentCard } from '../lab'
import { Pill } from '../ui'
import { aiLessonPath, experimentPath } from '../../lib/paths'
import { practiceItemLinks, relativeTime, shortDate } from './practiceDisplay'

export function PracticeCard({ item }: { item: PracticeItem }) {
  const { t, lang } = useI18n()
  const finished = item.status === 'finished'
  const when = finished && item.finishedAt ? item.finishedAt : item.lastOpenedAt
  const links = practiceItemLinks(item)

  const status = (
    <Pill kind="label" tone={finished ? 'green' : 'amber'} icon={finished ? <span aria-hidden="true">✓</span> : undefined}>
      {t(finished ? 'practiceList.statusFinished' : 'practiceList.statusInProgress')}
    </Pill>
  )
  // A "Remember it?" round is due on this lab or AI lesson (docs/specs/lab-learning-loop.md, 4.5): a quiet pointer.
  const recallPath =
    item.type === 'experiment' && item.recallDue
      ? experimentPath(item.experiment.slug)
      : item.type === 'ai_lesson' && item.recallDue
        ? aiLessonPath(item.aiLesson.slug)
        : null
  const badge =
    recallPath ? (
      <span className="practice-card__badges">
        {status}
        <Link className="pill pill--mint practice-card__recall" to={recallPath}>
          {t('learn.chip')}
        </Link>
      </span>
    ) : (
      status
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
        {t(finished ? (item.type === 'case_study' ? 'practiceList.again' : 'labCta.again') : 'practiceList.continue')}
      </Link>
    </>
  )

  if (item.type === 'ai_lesson') return <AiLessonCard lesson={item.aiLesson} badge={badge} footer={footer} />
  return item.type === 'experiment' ? (
    <ExperimentCard experiment={item.experiment} badge={badge} footer={footer} />
  ) : (
    <CaseStudyCard caseStudy={item.caseStudy} badge={badge} footer={footer} />
  )
}
