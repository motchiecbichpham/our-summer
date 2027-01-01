import { type ReactNode } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

const PIN_HEAD = require('../../../assets/images/pin-head.png')
const CIRCLE_SIZE = 64
const HEAD_SIZE = 52

/** Pin's head beside what Pin says: a hint, feedback, a note. */
export function PinSays({ children }: { children: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.circle} aria-hidden>
        <Image source={PIN_HEAD} accessible={false} style={styles.head} />
      </View>
      <View style={styles.message}>{typeof children === 'string' ? <Text style={styles.text}>{children}</Text> : children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  circle: { width: CIRCLE_SIZE, height: CIRCLE_SIZE, borderRadius: CIRCLE_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.sky },
  head: { width: HEAD_SIZE, height: HEAD_SIZE },
  message: { flex: 1, paddingVertical: tokens.space[3], paddingHorizontal: tokens.space[3], borderRadius: tokens.radius.button, backgroundColor: tokens.color.surface, ...shadows.chip },
  text: { ...text.body, color: tokens.color.ink },
})
