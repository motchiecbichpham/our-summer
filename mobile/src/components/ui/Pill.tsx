import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

export type PillTone = 'neutral' | 'green' | 'violet' | 'amber' | 'red'

export type PillProps = {
  label: string
  tone?: PillTone
  testID?: string
}

const TONE_COLOR: Record<PillTone, string> = {
  neutral: tokens.color['bg-2'],
  green: tokens.color.green,
  violet: tokens.color.violet,
  amber: tokens.color.amber,
  red: tokens.color.red,
}

/** A small tag (difficulty, minutes, "needs an adult"). */
export function Pill({ label, tone = 'neutral', testID }: PillProps) {
  return (
    <View testID={testID} style={[styles.pill, { backgroundColor: TONE_COLOR[tone] }]}>
      <Text style={styles.label}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: tokens.space[2],
    paddingVertical: tokens.space[1],
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
  },
  label: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.ink },
})
