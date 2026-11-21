export type StatStatus = 'neutral' | 'ok' | 'warn'

type StatChipProps = {
  label: string
  value: string
  status?: StatStatus
}

/** A live reading shown over the stage, e.g. a sensor value. */
export function StatChip({ label, value, status = 'neutral' }: StatChipProps) {
  return (
    <div className={`chip chip--${status}`} role="status">
      <span className="chip__label">{label}</span>
      {/* key restarts the value-in animation whenever the value changes */}
      <span key={value} className="chip__value">
        {value}
      </span>
    </div>
  )
}
