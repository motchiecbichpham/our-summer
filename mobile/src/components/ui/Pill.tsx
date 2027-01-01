import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens, type ColorName } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'

/** The accent families that have a soft tile and a readable ink. */
export type Tone = 'neutral' | 'green' | 'purple' | 'sun' | 'coral' | 'sky'

export const TONES: Record<Tone, { soft: ColorName; ink: ColorName }> = {
  neutral: { soft: 'track', ink: 'body' },
  green: { soft: 'green-soft', ink: 'green-ink' },
  purple: { soft: 'purple-soft', ink: 'purple-ink' },
  sun: { soft: 'sun-soft', ink: 'sun-ink' },
  coral: { soft: 'coral-soft', ink: 'coral-ink' },
  sky: { soft: 'sky-soft', ink: 'sky-ink' },
}

const ICON_SIZE = 15

export type PillProps = {
  label: string
  tone?: Tone
  icon?: IconName
  testID?: string
}

/** A small tag (difficulty, minutes, "needs an adult"). */
export function Pill({ label, tone = 'neutral', icon, testID }: PillProps) {
  const ink = tokens.color[TONES[tone].ink]
  return (
    <View testID={testID} style={[styles.pill, { backgroundColor: tokens.color[TONES[tone].soft] }]}>
      {icon ? <Icon name={icon} size={ICON_SIZE} color={ink} /> : null}
      <Text style={[styles.label, { color: ink }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[1],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[1],
    borderRadius: tokens.radius.button,
  },
  label: { ...text.smallStrong, flexShrink: 1 },
})
