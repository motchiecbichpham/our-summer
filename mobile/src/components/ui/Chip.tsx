import { type ComponentRef, type ReactNode, type Ref } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'

const ICON_SIZE = 18
/** A chip sits in a row with little room: its text stops growing here with the system text size. */
const MAX_FONT_SCALE = 1.3

export type ChipProps = {
  label: string
  icon?: IconName
  /** Instead of the icon (a toy, a bar). */
  leading?: ReactNode
  /** Without it the chip only shows something. */
  onPress?: () => void
  role?: 'button' | 'link'
  /** What a screen reader says when the label alone is not enough ("150 Summer Stars"). */
  accessibilityLabel?: string
  ref?: Ref<ComponentRef<typeof View>>
  testID?: string
  children?: ReactNode
}

/** A white floating chip over a scene: the level, the stars, a lab tool. */
export function Chip({ label, icon, leading, onPress, role = 'button', accessibilityLabel, ref, testID, children }: ChipProps) {
  const content = (
    <>
      {leading ?? (icon ? <Icon name={icon} size={ICON_SIZE} /> : null)}
      {children ?? (
        <Text numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
          {label}
        </Text>
      )}
    </>
  )
  if (!onPress) {
    return (
      <View ref={ref} accessible accessibilityLabel={accessibilityLabel ?? label} testID={testID} style={styles.chip}>
        {content}
      </View>
    )
  }
  return (
    <Pressable ref={ref} role={role} accessibilityLabel={accessibilityLabel ?? label} onPress={onPress} testID={testID} style={({ pressed }) => [styles.chip, pressed ? styles.pressed : null]}>
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    minWidth: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: tokens.space[3],
    borderRadius: MIN_TOUCH_TARGET / 2,
    backgroundColor: tokens.color.surface,
    ...shadows.chip,
  },
  pressed: { backgroundColor: tokens.color['sky-soft'] },
  label: { ...text.label, flexShrink: 1 },
})
