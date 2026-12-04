import { type ReactNode } from 'react'
import { Link } from 'react-router'
import { type AiLessonSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { aiLessonPath } from '../../lib/paths'
import { Pill } from '../ui'
import { aiModes, aiStatusView } from './aiDisplay'

type AiLessonCardProps = {
  lesson: AiLessonSummary
  /** Replaces the status pill (the Practice tab brings its own). */
  badge?: ReactNode
  footer?: ReactNode
}

/** One AI lesson in the list or on Practice: number, mode, title, summary, minutes, status and the recall chip. */
export function AiLessonCard({ lesson, badge, footer }: AiLessonCardProps) {
  const { t } = useI18n()
  const mode = aiModes[lesson.mode]
  const status = aiStatusView(lesson.status)
  const defaultBadge = (
    <span className="ai-lesson-card__badges">
      {status && (
        <Pill kind="label" tone={status.tone} icon={status.icon ? <span aria-hidden="true">{status.icon}</span> : undefined}>
          {t(status.labelKey)}
        </Pill>
      )}
      {lesson.recallDue && (
        <Link className="pill pill--mint ai-lesson-card__recall" to={aiLessonPath(lesson.slug)}>
          {t('learn.chip')}
        </Link>
      )}
    </span>
  )
  return (
    <article className="ai-lesson-card card">
      <div className="ai-lesson-card__cover" aria-hidden="true">
        <span className="ai-lesson-card__number">{lesson.number}</span>
        <span className="ai-lesson-card__emoji">{mode.emoji}</span>
      </div>
      <div className="ai-lesson-card__body">
        <p className="ai-lesson-card__meta">
          {t('ai.list.lessonN', { n: lesson.number })} · {t(mode.labelKey)} · {t('cases.minutes', { n: lesson.minutes })}
        </p>
        <h3 className="ai-lesson-card__title">
          <Link className="ai-lesson-card__link" to={aiLessonPath(lesson.slug)}>
            {lesson.title}
          </Link>
        </h3>
        <p className="ai-lesson-card__summary">{lesson.summary}</p>
        {!lesson.hasActivity && <p className="ai-lesson-card__soon">{t('caseStudy.comingSoon')}</p>}
        <div className="ai-lesson-card__status">{badge ?? defaultBadge}</div>
        {footer && <div className="ai-lesson-card__footer">{footer}</div>}
      </div>
    </article>
  )
}
