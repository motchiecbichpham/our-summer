import { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon } from './Icon'

export type ListItemProps = {
  title: string
  subtitle?: string
  /** An IconTile or a small picture before the text. */
  leading?: ReactNode
  /** Opens the item: list rows lead to another screen, so they are links. */
  onPress: () => void
  testID?: string
}

export function ListItem({ title, subtitle, leading, onPress, testID }: ListItemProps) {
  return (
    <Pressable
      role="link"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      {leading}
      <View style={styles.text}>
        <Text style={text.strong}>{title}</Text>
        {subtitle ? <Text style={text.small}>{subtitle}</Text> : null}
      </View>
      <Icon name="next" />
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
    borderRadius: tokens.radius.card,
    backgroundColor: tokens.color.surface,
    ...shadows.card,
  },
  pressed: { backgroundColor: tokens.color['sky-soft'] },
  text: { flex: 1, gap: tokens.space[1] },
})
