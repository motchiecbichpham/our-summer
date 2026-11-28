import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { type ExperimentSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { splitDevices } from '../caseStudies/caseStudyDisplay'
import { Pill } from '../ui'
import { materialKinds, topics } from './labDisplay'

export const LAB_PATH = '/chemistry-lab'

type ExperimentCardProps = {
  experiment: ExperimentSummary
  /** A status pill over the cover (the Practice tab). */
  badge?: ReactNode
  footer?: ReactNode
  /** Admin edit and delete controls, over the cover. */
  actions?: ReactNode
}

export function ExperimentCard({ experiment, badge, footer, actions }: ExperimentCardProps) {
  const { t, lang } = useI18n()
  const location = useLocation()
  const [coverFailed, setCoverFailed] = useState(false)
  const materialsId = useId()
  const topic = topics[experiment.topic]
  const { visible, hidden } = splitDevices(experiment.materials)
  const hiddenNames = hidden.map((m) => m.name).join(', ')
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
        <span className={`case-card__domain ${badge ? 'case-card__domain--start' : ''}`.trim()}>
          <Pill kind="label" tone={topic.tone}>
            {t(topic.labelKey)}
          </Pill>
        </span>
        {badge && <span className="case-card__badge">{badge}</span>}
      </div>
      {actions && <div className="case-card__actions">{actions}</div>}

      <div className="case-card__body">
        <p className="case-card__meta">
          {t(steps, { count: experiment.stepCount })} · {t('cases.minutes', { n: experiment.estimatedMinutes })}
        </p>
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

        {experiment.materials.length > 0 && (
          <>
            <span id={materialsId} className="visually-hidden">
              {t('lab.materials')}
            </span>
            <ul className="case-card__devices" aria-labelledby={materialsId}>
              {visible.map((material) => {
                const kind = materialKinds[material.kind]
                return (
                  <li key={material.slug}>
                    <Pill tone={kind.tone} icon={<span aria-hidden="true">{kind.symbol}</span>}>
                      <span className="case-card__device-name">{material.name}</span>
                    </Pill>
                  </li>
                )
              })}
              {hidden.length > 0 && (
                <li title={hiddenNames}>
                  <Pill tone="sand">
                    <span aria-hidden="true">{t('cases.moreDevices', { n: hidden.length })}</span>
                    <span className="visually-hidden">{hiddenNames}</span>
                  </Pill>
                </li>
              )}
            </ul>
          </>
        )}
        {footer && <div className="case-card__footer">{footer}</div>}
      </div>
    </article>
  )
}
