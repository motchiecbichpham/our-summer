import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { tokens, type ColorName } from '../../theme/tokens'

export type ProgressBarProps = {
  /** How much is filled, 0 to 1. */
  ratio: number
  color?: ColorName
  track?: ColorName
  height?: number
  /** What the bar measures and its values, read out as a progress bar; without it the bar is decorative. */
  a11y?: { label: string; min?: number; max: number; now: number; text?: string }
  style?: StyleProp<ViewStyle>
}

const DEFAULT_HEIGHT = 14

/** A rounded bar filled up to `ratio`; empty when there is nothing to measure (0 of 0). */
export function ProgressBar({ ratio, color = 'sun', track = 'track', height = DEFAULT_HEIGHT, a11y, style }: ProgressBarProps) {
  const filled = Number.isNaN(ratio) ? 0 : Math.min(1, Math.max(0, ratio))
  const named = a11y
    ? ({ accessible: true, role: 'progressbar', accessibilityLabel: a11y.label, accessibilityValue: { min: a11y.min ?? 0, max: a11y.max, now: a11y.now, text: a11y.text } } as const)
    : ({ 'aria-hidden': true } as const)
  return (
    <View {...named} style={[styles.track, { height, borderRadius: height / 2, backgroundColor: tokens.color[track] }, style]}>
      <View testID="progress-fill" style={{ width: `${filled * 100}%`, borderRadius: height / 2, backgroundColor: tokens.color[color] }} />
    </View>
  )
}

const styles = StyleSheet.create({ track: { flexDirection: 'row', overflow: 'hidden' } })
