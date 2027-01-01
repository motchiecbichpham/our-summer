import { type ReactNode } from 'react'
import { Link } from 'react-router'
import { type AiLessonSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { aiLessonPath } from '../../lib/paths'
import { Icon, Pill } from '../ui'
import { aiCtaKey, aiModeLook, aiModes, aiStatusView } from './aiDisplay'

type AiLessonCardProps = {
  lesson: AiLessonSummary
  /** The lesson to play next: outlined, with a button. */
  next?: boolean
  /** Replaces the status (My labs brings its own). */
  badge?: ReactNode
  footer?: ReactNode
}

/** One AI lesson in the list or in My labs: number, mode, title, summary, minutes, status and the recall chip. */
export function AiLessonCard({ lesson, next = false, badge, footer }: AiLessonCardProps) {
  const { t } = useI18n()
  const look = aiModeLook[lesson.mode]
  const status = aiStatusView(lesson.status)
  const finished = lesson.status === 'finished'
  const defaultBadge = (
    <>
      {status && !finished && (
        <Pill tone={status.tone} icon={status.icon ? <span aria-hidden="true">{status.icon}</span> : undefined}>
          {t(status.labelKey)}
        </Pill>
      )}
      {lesson.recallDue && (
        <Link className="pill pill--mint ai-lesson-card__recall" to={aiLessonPath(lesson.slug)}>
          {t('learn.chip')}
        </Link>
      )}
    </>
  )
  return (
    <article className={`ai-lesson-card card ${next ? 'is-next' : ''}`.trim()}>
      <div className="ai-lesson-card__head">
        <span className={`icon-tile tone--${look.tone}`}>
          <Icon name={look.icon} size={28} stroke={2.5} />
        </span>
        <p className={`ai-lesson-card__number ai-lesson-card__number--${look.tone}`}>
          {t('ai.list.lessonN', { n: lesson.number })}
        </p>
        {finished && status && !badge && (
          <span className="done-check">
            <Icon name="check" size={20} stroke={3} />
            <span className="visually-hidden">{t(status.labelKey)}</span>
          </span>
        )}
      </div>
      <h3 className="ai-lesson-card__title">
        <Link className="ai-lesson-card__link" to={aiLessonPath(lesson.slug)}>
          {lesson.title}
        </Link>
      </h3>
      <p className="ai-lesson-card__summary">{lesson.summary}</p>
      <p className="ai-lesson-card__meta">
        {t(aiModes[lesson.mode].labelKey)} · {t('cases.minutes', { n: lesson.minutes })}
      </p>
      {!lesson.hasActivity && <p className="ai-lesson-card__soon">{t('caseStudy.comingSoon')}</p>}
      <div className="ai-lesson-card__badges">{badge ?? defaultBadge}</div>
      {next && !footer && (
        // The title above is the card's link; this is the same way in, drawn as the button a child looks for.
        <span className="btn btn--pop ai-lesson-card__start" aria-hidden="true">
          {t(aiCtaKey(lesson.status))}
        </span>
      )}
      {footer && <div className="case-card__footer ai-lesson-card__footer">{footer}</div>}
    </article>
  )
}
