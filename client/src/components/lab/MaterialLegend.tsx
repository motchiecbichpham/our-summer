import { useI18n } from '../../i18n'
import { materialKinds } from './labDisplay'

export function MaterialLegend() {
  const { t } = useI18n()
  return (
    <ul className="device-legend" aria-label={t('materialKind.legend')}>
      {Object.values(materialKinds).map((kind) => (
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
