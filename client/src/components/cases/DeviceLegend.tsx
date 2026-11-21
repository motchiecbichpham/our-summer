import { useI18n } from '../../i18n'
import { deviceKinds } from './caseStudyDisplay'

/** Explains the device pill colours. */
export function DeviceLegend() {
  const { t } = useI18n()
  return (
    <ul className="device-legend" aria-label={t('deviceKind.legend')}>
      {Object.values(deviceKinds).map((kind) => (
        <li key={kind.labelKey} className="device-legend__item">
          <span className={`device-legend__swatch pill--${kind.tone}`} aria-hidden="true">
            {kind.symbol}
          </span>
          {t(kind.labelKey)}
        </li>
      ))}
    </ul>
  )
}
