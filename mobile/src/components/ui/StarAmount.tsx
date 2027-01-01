import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Icon } from './Icon'

const STAR_SIZE = 20

/** A star and an amount ("+100"). */
export function StarAmount({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <Icon name="star" size={STAR_SIZE} />
      <Text style={text.cardTitle}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({ row: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: tokens.space[1] } })
