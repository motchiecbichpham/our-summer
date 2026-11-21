import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { type CaseStudySummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { Pill } from '../ui'
import { deviceKinds, deviceLabel, domains, splitDevices } from './caseStudyDisplay'

type CaseStudyCardProps = {
  caseStudy: CaseStudySummary
  /** Shown on the cover's top right instead of the domain pill, which then moves to the top left */
  badge?: ReactNode
  /** Shown at the bottom of the card, above the stretched link (e.g. Practice's time line and button) */
  footer?: ReactNode
}

/**
 * One case study card. The name is the only link; it stretches over the whole card,
 * so the card is clickable but screen readers read the rest of the card as plain text.
 */
export function CaseStudyCard({ caseStudy, badge, footer }: CaseStudyCardProps) {
  const { t } = useI18n()
  const location = useLocation()
  const [coverFailed, setCoverFailed] = useState(false)
  const devicesId = useId()
  const domain = domains[caseStudy.domain]
  const { visible, hidden } = splitDevices(caseStudy.devices)
  const hiddenNames = hidden.map(deviceLabel).join(', ')

  return (
    <article className="case-card">
      <div className="case-card__cover">
        {coverFailed ? (
          <div className="case-card__fallback" aria-hidden="true">
            {caseStudy.name.charAt(0)}
          </div>
        ) : (
          <img
            src={caseStudy.coverImage.url}
            alt={caseStudy.coverImage.alt}
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        )}
        <span className={`case-card__domain ${badge ? 'case-card__domain--start' : ''}`.trim()}>
          <Pill kind="label" tone={domain.tone}>
            {t(domain.labelKey)}
          </Pill>
        </span>
        {badge && <span className="case-card__badge">{badge}</span>}
      </div>

      <div className="case-card__body">
        <p className="case-card__meta">
          {caseStudy.locationName} · {t('cases.minutes', { n: caseStudy.estimatedMinutes })}
        </p>
        <h3 className="case-card__name">
          <Link
            className="case-card__link"
            to={`/case-studies/${caseStudy.slug}`}
            // The detail page's back link returns to the list with the same search; only the list passes it.
            state={location.pathname === '/case-studies' ? { listSearch: location.search } : undefined}
          >
            {caseStudy.name}
          </Link>
        </h3>
        <p className="case-card__desc">{caseStudy.shortDescription}</p>
        {/* Always rendered, so cards with and without a kit are the same height */}
        <p className="case-card__kit">
          {caseStudy.kit && t('cases.kit', { name: `${caseStudy.kit.maker} ${caseStudy.kit.name}` })}
        </p>

        {caseStudy.devices.length > 0 && (
          <>
            <span id={devicesId} className="visually-hidden">
              {t('cases.devices')}
            </span>
            <ul className="case-card__devices" aria-labelledby={devicesId}>
              {visible.map((device) => {
                const kind = deviceKinds[device.kind]
                return (
                  <li key={device.slug}>
                    <Pill tone={kind.tone} icon={<span aria-hidden="true">{kind.symbol}</span>}>
                      <span className="case-card__device-name">{deviceLabel(device)}</span>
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
