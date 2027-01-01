import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { centred, text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Card, Icon, TONES, type IconName, type Tone } from '../ui'

const ICON_SIZE = 26

/** A tinted note under an icon and a title: the safety notes, the puzzle, what happens and why. */
export function Callout({ tone, icon, title, children }: { tone: Tone; icon: IconName; title: string; children: ReactNode }) {
  return (
    <Card tint={TONES[tone].soft}>
      <View style={styles.top}>
        <Icon name={icon} size={ICON_SIZE} color={tokens.color[TONES[tone].ink]} />
        <Text role="heading" style={styles.title}>
          {title}
        </Text>
      </View>
      {children}
    </Card>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { ...centred(text.heading), flexShrink: 1 },
})
