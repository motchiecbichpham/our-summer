import { Pressable, StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

export type ListItemProps = {
  title: string
  subtitle?: string
  /** Opens the item: list rows lead to another screen, so they are links. */
  onPress: () => void
  testID?: string
}

export function ListItem({ title, subtitle, onPress, testID }: ListItemProps) {
  return (
    <Pressable
      role="link"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.chevron} aria-hidden>
        ›
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.raised,
  },
  pressed: { backgroundColor: tokens.color['bg-2'] },
  text: { flex: 1, gap: tokens.space[1] },
  title: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  subtitle: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  chevron: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.muted },
})
