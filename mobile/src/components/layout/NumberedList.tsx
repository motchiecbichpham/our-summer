import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens, type ColorName } from '../../theme/tokens'

const NUMBER_SIZE = 42
/** The numbers' colours, in turn; white reads on each. */
const COLORS: readonly ColorName[] = ['coral-ink', 'purple', 'green-ink']

export type NumberedItem = { key: string | number; text: string; /** A short line above the text ("Lesson 1"). */ tag?: string }

/** Things in order, each beside a coloured number: an experiment's steps, a course's lessons. */
export function NumberedList({ items, textTestID }: { items: readonly NumberedItem[]; textTestID?: string }) {
  return (
    <View role="list" style={styles.list}>
      {items.map((item, i) => (
        <View key={item.key} role="listitem" style={styles.item}>
          <View aria-hidden style={[styles.number, { backgroundColor: tokens.color[COLORS[i % COLORS.length] ?? 'purple'] }]}>
            <Text maxFontSizeMultiplier={1.2} style={styles.numberText}>
              {i + 1}
            </Text>
          </View>
          <View style={styles.card}>
            {item.tag ? <Text style={styles.tag}>{item.tag}</Text> : null}
            <Text testID={textTestID} style={item.tag ? text.cardTitle : styles.text}>
              {item.text}
            </Text>
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[3] },
  item: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  number: { width: NUMBER_SIZE, height: NUMBER_SIZE, borderRadius: NUMBER_SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  numberText: { ...text.button, color: tokens.color.surface },
  card: { flex: 1, minHeight: 54, justifyContent: 'center', gap: 2, paddingHorizontal: tokens.space[4], paddingVertical: tokens.space[3], borderRadius: tokens.radius.button, backgroundColor: tokens.color.surface },
  tag: { ...text.smallStrong, color: tokens.color['green-ink'] },
  text: { ...text.strong, color: tokens.color.ink },
})
