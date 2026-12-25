import Ionicons from '@expo/vector-icons/Ionicons'
import { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

type IconName = keyof typeof Ionicons.glyphMap

const ICON_SIZE = 18

/** The password eye: shows or hides what was typed, named Show/Hide for screen readers. */
export type SecretToggle = { shown: boolean; onToggle: () => void; showLabel: string; hideLabel: string }

export type AuthFieldProps = {
  /** The field's name: shown small and uppercase, read out as written. */
  label: string
  icon: IconName
  value: string
  onChangeText: (text: string) => void
  /** Ids the error text (`signin-<name>-error`). */
  name: string
  editable: boolean
  /** The translated error, which replaces the hint. */
  error?: string
  hint?: string
  secret?: SecretToggle
  keyboardType?: TextInputProps['keyboardType']
  autoComplete?: TextInputProps['autoComplete']
  autoCapitalize?: TextInputProps['autoCapitalize']
  /** Shown under the error (the email-taken "sign in instead" link). */
  children?: ReactNode
}

/** A sign-in field: uppercase label, a leading icon and, for the password, the eye toggle. */
export function AuthField({ label, icon, value, onChangeText, name, editable, error, hint, secret, keyboardType, autoComplete, autoCapitalize, children }: AuthFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.control, error ? styles.invalid : null]}>
        <Ionicons name={icon} size={ICON_SIZE} color={tokens.color.muted} aria-hidden importantForAccessibility="no" />
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secret ? !secret.shown : false}
          autoCapitalize={autoCapitalize ?? 'none'}
          autoCorrect={false}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          editable={editable}
        />
        {secret ? <EyeToggle secret={secret} /> : null}
      </View>
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? (
        <Text testID={`signin-${name}-error`} style={styles.error}>
          {error}
        </Text>
      ) : null}
      {children}
    </View>
  )
}

function EyeToggle({ secret }: { secret: SecretToggle }) {
  const label = secret.shown ? secret.hideLabel : secret.showLabel
  return (
    <Pressable role="button" accessibilityLabel={label} accessibilityState={{ selected: secret.shown }} onPress={secret.onToggle} style={styles.eye}>
      <Ionicons name={secret.shown ? 'eye-off-outline' : 'eye-outline'} size={ICON_SIZE + 2} color={tokens.color['ink-2']} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  field: { gap: tokens.space[2] },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.xs, letterSpacing: 1, textTransform: 'uppercase', color: tokens.color.muted },
  control: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    paddingLeft: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  invalid: { borderColor: tokens.color.danger },
  input: { flex: 1, minHeight: MIN_TOUCH_TARGET, paddingRight: tokens.space[3], fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
  eye: { minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  error: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.danger },
})
