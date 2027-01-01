import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'
import { TONES, type Tone } from './Pill'

const ICON_SIZE = 26

export type Fact = { icon: IconName; label: string; tone: Tone }

/** A page's key facts side by side: the time, the steps, the difficulty. */
export function FactTiles({ facts }: { facts: readonly Fact[] }) {
  return (
    <View role="list" style={styles.row}>
      {facts.map((fact) => (
        <View key={fact.label} role="listitem" style={[styles.tile, { backgroundColor: tokens.color[TONES[fact.tone].soft] }]}>
          <Icon name={fact.icon} size={ICON_SIZE} color={tokens.color[TONES[fact.tone].ink]} />
          <Text style={styles.label}>{fact.label}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  // Each tile is as wide as its words need, so a long one ("Intermediate") never breaks; what doesn't fit wraps.
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  tile: { flexGrow: 1, minWidth: '20%', maxWidth: '100%', alignItems: 'center', gap: tokens.space[1], paddingVertical: tokens.space[3], paddingHorizontal: tokens.space[2], borderRadius: tokens.radius.button },
  label: { ...text.smallStrong, textAlign: 'center' },
})
