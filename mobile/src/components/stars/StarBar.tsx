import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { barRatio, type Bar } from '../../shared'
import { tokens } from '../../theme/tokens'

type StarBarProps = {
  bar: Bar
  /** The stars at the bar's start, so a screen reader hears totals: "Tin Robot: 430 of 600 stars". */
  min?: number
  /** The toy the bar leads to. */
  name: string
}

/** A stars progress bar, read out as a progress bar with its totals (the web's StarBar). */
export function StarBar({ bar, min = 0, name }: StarBarProps) {
  const { t } = useI18n()
  const now = min + Math.round(bar.value)
  const max = min + bar.max
  return (
    <View
      accessible
      role="progressbar"
      accessibilityLabel={t('achievements.barAria', { name, value: now, max })}
      accessibilityValue={{ min, max, now }}
      style={styles.track}
    >
      <View style={[styles.fill, { flex: barRatio(bar) }]} />
      <View style={{ flex: 1 - barRatio(bar) }} />
    </View>
  )
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.green },
})
