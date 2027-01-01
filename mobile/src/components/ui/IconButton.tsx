import { useState, type ComponentRef, type Ref } from 'react'
import { Pressable, StyleSheet, type StyleProp, type View, type ViewStyle } from 'react-native'

import { shadows } from '../../theme/shadows'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'

const RAISED_SIZE = 46

export type IconButtonProps = {
  icon: IconName
  /** What a screen reader reads out: the icon has no visible text. */
  accessibilityLabel: string
  onPress: () => void
  /** `link` for a button that navigates (back); `button` (default) for one that acts in place. */
  role?: 'button' | 'link'
  /** A white round button floating over a scene. */
  raised?: boolean
  testID?: string
  /** To move a screen reader back to the button (a popup it opened closes). */
  ref?: Ref<ComponentRef<typeof View>>
  style?: StyleProp<ViewStyle>
}

/** A touch-sized button that is only its icon: no outline; a soft round highlight while pressed. */
export function IconButton({ icon, accessibilityLabel, onPress, role = 'button', raised = false, testID, ref, style }: IconButtonProps) {
  const [pressed, setPressed] = useState(false)
  return (
    <Pressable
      ref={ref}
      role={role}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={tokens.space[1]}
      testID={testID}
      style={[styles.base, raised ? styles.raised : null, pressed ? styles.pressed : null, style]}
    >
      <Icon name={icon} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: MIN_TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: tokens.color['sky-soft'] },
  raised: { width: RAISED_SIZE, height: RAISED_SIZE, borderRadius: RAISED_SIZE / 2, backgroundColor: tokens.color.surface, ...shadows.chip },
})
