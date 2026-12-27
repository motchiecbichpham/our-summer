import { useState } from 'react'
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { IconText, type IconName } from './Icon'

export type ButtonVariant = 'pop' | 'amber' | 'ghost'

export type ButtonProps = {
  label: string
  onPress: () => void
  /** `pop` (default): the primary green button. `amber`: the same in yellow, to do something again. `ghost`: a quiet secondary one. */
  variant?: ButtonVariant
  disabled?: boolean
  /** Set on a button that folds or unfolds something: read out as expanded or collapsed. */
  expanded?: boolean
  /** An icon before the label. A label's own ← / → are drawn as arrow icons. */
  icon?: IconName
  /** Read out instead of `label` when the label alone is not enough. */
  accessibilityLabel?: string
  /** Smaller text and sides, for a bar with little room; the touch target stays. */
  compact?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The web `Button`: an ink outline; `pop` darkens and sinks a little while pressed, `amber` only sinks. */
export function Button({ label, onPress, variant = 'pop', disabled = false, expanded, icon, accessibilityLabel, compact = false, testID, style }: ButtonProps) {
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
        styles[variant],
        pressed && !disabled ? styles[`${variant}Pressed`] : null,
        disabled ? styles.disabled : null,
        compact ? styles.compact : null,
        style,
      ]}
    >
      <IconText text={label} icon={icon} style={[styles.label, variant === 'ghost' ? null : styles.strongLabel, compact ? styles.compactLabel : null]} />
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
  amber: { backgroundColor: tokens.color.amber, borderColor: tokens.color.ink },
  amberPressed: { transform: [{ translateY: 1 }] },
  ghost: { backgroundColor: 'transparent', borderColor: tokens.color['line-strong'] },
  ghostPressed: { backgroundColor: tokens.color['bg-2'] },
  disabled: { opacity: DISABLED_OPACITY },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  compact: { minWidth: MIN_TOUCH_TARGET, paddingHorizontal: tokens.space[2] },
  compactLabel: { fontSize: tokens.font.sm },
  strongLabel: { fontFamily: fontFamily.extraBold },
})
