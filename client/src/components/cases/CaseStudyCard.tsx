import { useId, useState } from 'react'
import { Link } from 'react-router'
import { type CaseStudySummary } from '../../api/types'
import { Pill } from '../ui'
import { deviceKinds, deviceLabel, domains, splitDevices } from './caseStudyDisplay'

type CaseStudyCardProps = {
  caseStudy: CaseStudySummary
}

/**
 * One case study card. The name is the only link; it stretches over the whole card,
 * so the card is clickable but screen readers read the rest of the card as plain text.
 */
export function CaseStudyCard({ caseStudy }: CaseStudyCardProps) {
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
        <span className="case-card__domain">
          <Pill kind="label" tone={domain.tone}>
            {domain.label}
          </Pill>
        </span>
      </div>

      <div className="case-card__body">
        <p className="case-card__meta">
          {caseStudy.locationName} · {caseStudy.estimatedMinutes} min
        </p>
        <h3 className="case-card__name">
          <Link className="case-card__link" to={`/case-studies/${caseStudy.slug}`}>
            {caseStudy.name}
          </Link>
        </h3>
        <p className="case-card__desc">{caseStudy.shortDescription}</p>

        {caseStudy.devices.length > 0 && (
          <>
            <span id={devicesId} className="visually-hidden">
              Devices
            </span>
            <ul className="case-card__devices" aria-labelledby={devicesId}>
              {visible.map((device) => {
                const kind = deviceKinds[device.kind]
                return (
                  <li key={device.slug}>
                    <Pill tone={kind.tone} icon={<span aria-hidden="true">{kind.symbol}</span>}>
                      {deviceLabel(device)}
                    </Pill>
                  </li>
                )
              })}
              {hidden.length > 0 && (
                <li title={hiddenNames}>
                  <Pill tone="sand">
                    <span aria-hidden="true">+{hidden.length} more</span>
                    <span className="visually-hidden">{hiddenNames}</span>
                  </Pill>
                </li>
              )}
            </ul>
          </>
        )}
      </div>
    </article>
  )
}
