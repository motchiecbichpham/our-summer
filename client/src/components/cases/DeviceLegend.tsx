import { deviceKinds } from './caseStudyDisplay'

/** Explains the device pill colours. */
export function DeviceLegend() {
  return (
    <ul className="device-legend" aria-label="Device types">
      {Object.values(deviceKinds).map((kind) => (
        <li key={kind.label} className="device-legend__item">
          <span className={`device-legend__swatch pill--${kind.tone}`} aria-hidden="true">
            {kind.symbol}
          </span>
          {kind.label}
        </li>
      ))}
    </ul>
  )
}
