import { Pressable, StyleSheet, Text } from 'react-native'

import { text } from '../../theme/text'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'

const ICON_SIZE = 18

export type FilterChipProps = {
  label: string
  selected: boolean
  onPress: () => void
  /** `tab` and `radio` for one choice of several, `button` (default) for a toggle. */
  role?: 'button' | 'tab' | 'radio'
  icon?: IconName
  /** Set on a chip that folds open its options. */
  expanded?: boolean
  disabled?: boolean
  accessibilityLabel?: string
  accessibilityLanguage?: string
  /** Shares a row's width evenly with its neighbours. */
  grow?: boolean
}

/** An outlined choice, purple once chosen: filters, tabs, an age range, a language. */
export function FilterChip({ label, selected, onPress, role = 'button', icon, expanded, disabled = false, accessibilityLabel, accessibilityLanguage, grow = false }: FilterChipProps) {
  const color = selected ? tokens.color.surface : tokens.color.ink
  const state = role === 'radio' ? { checked: selected, disabled } : { selected, disabled, ...(expanded === undefined ? {} : { expanded }) }
  return (
    <Pressable
      role={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityLanguage={accessibilityLanguage}
      accessibilityState={state}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, selected ? styles.selected : null, grow ? styles.grow : null, disabled ? styles.disabled : null]}
    >
      {icon ? <Icon name={icon} size={ICON_SIZE} color={color} /> : null}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: tokens.space[3],
    borderRadius: MIN_TOUCH_TARGET / 2,
    borderWidth: 2,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.surface,
  },
  selected: { borderColor: tokens.color.purple, backgroundColor: tokens.color.purple },
  grow: { flexGrow: 1 },
  disabled: { opacity: DISABLED_OPACITY },
  label: { ...text.label, flexShrink: 1, textAlign: 'center' },
})
