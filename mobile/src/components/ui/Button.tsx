import { useState } from 'react'
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

export type ButtonVariant = 'pop' | 'ghost'

export type ButtonProps = {
  label: string
  onPress: () => void
  /** `pop` (default): the primary green button. `ghost`: a quiet secondary one. */
  variant?: ButtonVariant
  disabled?: boolean
  /** Set on a button that folds or unfolds something: read out as expanded or collapsed. */
  expanded?: boolean
  /** Read out instead of `label` when the label alone is not enough. */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The web `Button`: an ink outline; `pop` darkens and sinks a little while pressed. */
export function Button({ label, onPress, variant = 'pop', disabled = false, expanded, accessibilityLabel, testID, style }: ButtonProps) {
  // Kept in state rather than Pressable's style callback so the pressed look can be checked in render tests.
  const [pressed, setPressed] = useState(false)
  return (
    <Pressable
      role="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={expanded === undefined ? { disabled } : { disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      testID={testID}
      style={[
        styles.base,
        variant === 'pop' ? styles.pop : styles.ghost,
        pressed && !disabled ? (variant === 'pop' ? styles.popPressed : styles.ghostPressed) : null,
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      <Text style={[styles.label, variant === 'pop' ? styles.popLabel : null]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: tokens.space[4],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.default,
    borderWidth: 1.5,
  },
  pop: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  popPressed: { backgroundColor: tokens.color['green-2'], transform: [{ translateY: 1 }] },
  ghost: { backgroundColor: 'transparent', borderColor: tokens.color['line-strong'] },
  ghostPressed: { backgroundColor: tokens.color['bg-2'] },
  disabled: { opacity: DISABLED_OPACITY },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  popLabel: { fontFamily: fontFamily.extraBold },
})
