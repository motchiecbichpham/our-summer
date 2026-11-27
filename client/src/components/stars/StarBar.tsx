import { type CSSProperties } from 'react'
import { useI18n } from '../../i18n'
import { type Bar, barRatio } from './starDisplay'

type StarBarProps = {
  bar: Bar
  /** The stars at the bar's start, so a screen reader hears totals: "Tin Robot: 430 of 600 stars". */
  min?: number
  /** The toy the bar leads to. */
  name: string
  className?: string
}

/** A stars progress bar, readable by a screen reader. The fill is a transform, so it animates cheaply. */
export function StarBar({ bar, min = 0, name, className }: StarBarProps) {
  const { t } = useI18n()
  const value = min + Math.round(bar.value)
  const max = min + bar.max
  return (
    <div
      className={`star-bar${className ? ` ${className}` : ''}`}
      role="progressbar"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={t('achievements.barAria', { name, value, max })}
    >
      <span className="star-bar__fill" style={{ '--fill': barRatio(bar) } as CSSProperties} />
    </div>
  )
}
