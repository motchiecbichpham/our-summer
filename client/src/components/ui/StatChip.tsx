export type StatStatus = 'neutral' | 'ok' | 'warn'

type StatChipProps = {
  label: string
  value: string
  status?: StatStatus
}

export function StatChip({ label, value, status = 'neutral' }: StatChipProps) {
  return (
    <div className={`chip chip--${status}`} role="status">
      <span className="chip__label">{label}</span>
      <span key={value} className="chip__value">
        {value}
      </span>
    </div>
  )
}
