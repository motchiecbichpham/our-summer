import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { type ExperimentSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { difficultyLabelKeys, difficultyTones } from '../caseStudies/caseStudyDisplay'
import { Icon, Pill } from '../ui'
import { topics } from './labDisplay'

export const LAB_PATH = '/chemistry-lab'

type ExperimentCardProps = {
  experiment: ExperimentSummary
  /** A status pill in place of the difficulty (My labs). */
  badge?: ReactNode
  footer?: ReactNode
  /** Admin edit and delete controls, over the cover. */
  actions?: ReactNode
}

export function ExperimentCard({ experiment, badge, footer, actions }: ExperimentCardProps) {
  const { t, lang } = useI18n()
  const location = useLocation()
  const [coverFailed, setCoverFailed] = useState(false)
  const topic = topics[experiment.topic]
  const steps = new Intl.PluralRules(lang).select(experiment.stepCount) === 'one' ? 'lab.steps_one' : 'lab.steps_other'

  return (
    <article className="case-card">
      <div className="case-card__cover">
        {coverFailed ? (
          <div className="case-card__fallback" aria-hidden="true">
            {experiment.name.charAt(0)}
          </div>
        ) : (
          <img
            src={experiment.coverImage.url}
            alt={experiment.coverImage.alt}
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        )}
      </div>
      {actions && <div className="case-card__actions">{actions}</div>}

      <div className="case-card__body">
        <p className="case-card__meta">{t(topic.labelKey)}</p>
        <h3 className="case-card__name">
          <Link
            className="case-card__link"
            to={`${LAB_PATH}/${experiment.slug}`}
            state={location.pathname === LAB_PATH ? { listSearch: location.search } : undefined}
          >
            {experiment.name}
          </Link>
        </h3>
        <p className="case-card__desc">{experiment.shortDescription}</p>

        <p className="case-card__meta case-card__facts">
          <Icon name="clock" size={18} stroke={2.5} />
          {t(steps, { count: experiment.stepCount })} · {t('cases.minutes', { n: experiment.estimatedMinutes })}
        </p>
        <div className="case-card__pills">
          {badge ?? (
            <Pill tone={difficultyTones[experiment.difficulty]}>{t(difficultyLabelKeys[experiment.difficulty])}</Pill>
          )}
        </div>
        {footer && <div className="case-card__footer">{footer}</div>}
      </div>
    </article>
  )
}
