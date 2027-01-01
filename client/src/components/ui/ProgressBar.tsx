type ProgressBarProps = { value: number; max: number; label: string; tone?: 'green' | 'sun' | 'coral'; className?: string }

/** A rounded progress bar, read out as `value` of `max`. */
export function ProgressBar({ value, max, label, tone = 'green', className = '' }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      className={`progress progress--${tone} ${className}`.trim()}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  )
}
