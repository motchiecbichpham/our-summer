import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

export type TextFieldProps = {
  label: string
  value: string
  onChangeText: (value: string) => void
  /** Already translated; shown under the input, which is then marked invalid. */
  error?: string
  hint?: string
  /** A password: hidden, with a Show / Hide button (as on sign-in). */
  secure?: boolean
  autoComplete?: TextInputProps['autoComplete']
  editable?: boolean
  testID?: string
}

/** A labelled text input with its error under it (docs/specs/profile.md, "Errors show under the field"). */
export function TextField({ label, value, onChangeText, error, hint, secure = false, autoComplete, editable = true, testID }: TextFieldProps) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  return (
    <View testID={testID} style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel={label}
          aria-invalid={error ? true : undefined}
          style={[styles.input, error ? styles.invalid : null]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !shown}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          editable={editable}
        />
        {secure ? (
          <Pressable
            role="button"
            accessibilityLabel={t(shown ? 'signin.hide' : 'signin.show')}
            accessibilityState={{ selected: shown }}
            onPress={() => setShown(!shown)}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>{t(shown ? 'signin.hide' : 'signin.show')}</Text>
          </Pressable>
        ) : null}
      </View>
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: tokens.space[2] },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
    fontFamily: fontFamily.regular,
    fontSize: tokens.font.md,
    color: tokens.color.ink,
  },
  invalid: { borderColor: tokens.color.danger },
  toggle: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: tokens.space[2] },
  toggleText: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.muted },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
  error: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.danger },
})
