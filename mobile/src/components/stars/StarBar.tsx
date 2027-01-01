import { useI18n } from '../../i18n/useI18n'
import { barRatio, type Bar } from '../../shared'
import { type ColorName } from '../../theme/tokens'
import { ProgressBar } from '../ui'

type StarBarProps = {
  bar: Bar
  /** The stars at the bar's start, so a screen reader hears totals: "Tin Robot: 430 of 600 stars". */
  min?: number
  /** The toy the bar leads to. */
  name: string
  height?: number
  color?: ColorName
}

/** A stars progress bar, read out with its totals (the web's StarBar). */
export function StarBar({ bar, min = 0, name, height, color = 'coral' }: StarBarProps) {
  const { t } = useI18n()
  const now = min + Math.round(bar.value)
  const max = min + bar.max
  return <ProgressBar ratio={barRatio(bar)} color={color} height={height} a11y={{ label: t('achievements.barAria', { name, value: now, max }), min, max, now }} />
}
