import { useState, type ReactNode } from 'react'
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { text } from '../../theme/text'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Icon, type IconName } from './Icon'
import { IconButton } from './IconButton'

const HEIGHT = 54
const ICON_SIZE = 22

export type TextFieldProps = {
  label: string
  value: string
  onChangeText: (value: string) => void
  icon?: IconName
  /** Already translated; shown under the input, which is then marked invalid. It replaces the hint. */
  error?: string
  hint?: string
  /** A password: hidden, with an eye that shows it. */
  secure?: boolean
  /** Off when the placeholder or the page already says it: the label is then only read out. */
  showLabel?: boolean
  placeholder?: string
  maxLength?: number
  returnKeyType?: TextInputProps['returnKeyType']
  keyboardType?: TextInputProps['keyboardType']
  autoComplete?: TextInputProps['autoComplete']
  autoCapitalize?: TextInputProps['autoCapitalize']
  editable?: boolean
  testID?: string
  errorTestID?: string
  /** Shown under the error (the email-taken "sign in instead" link). */
  children?: ReactNode
}

/** The app's text input: its label above, an icon inside, its hint or error under it. */
export function TextField({ label, value, onChangeText, icon, error, hint, secure = false, showLabel = true, autoCapitalize = 'none', editable = true, testID, errorTestID, children, ...input }: TextFieldProps) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  return (
    <View testID={testID} style={styles.field}>
      {showLabel ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.control, error ? styles.invalid : null]}>
        {icon ? <Icon name={icon} size={ICON_SIZE} color={tokens.color.muted} /> : null}
        <TextInput
          {...input}
          accessibilityLabel={label}
          aria-invalid={error ? true : undefined}
          style={styles.input}
          placeholderTextColor={tokens.color.muted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !shown}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          editable={editable}
        />
        {secure ? <IconButton icon={shown ? 'hide' : 'show'} accessibilityLabel={t(shown ? 'signin.hide' : 'signin.show')} onPress={() => setShown(!shown)} style={styles.eye} /> : null}
      </View>
      {hint && !error ? <Text style={text.small}>{hint}</Text> : null}
      {error ? (
        <Text role="alert" testID={errorTestID} style={styles.error}>
          {error}
        </Text>
      ) : null}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { ...text.smallStrong, color: tokens.color.body },
  control: {
    minHeight: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[4],
    borderRadius: tokens.radius.input,
    borderWidth: 2,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.surface,
  },
  invalid: { borderColor: tokens.color.danger },
  // No line height: iOS would draw the typed text low in the field.
  input: { ...text.body, lineHeight: undefined, flex: 1, minHeight: MIN_TOUCH_TARGET, paddingVertical: 0, color: tokens.color.ink },
  eye: { marginRight: -tokens.space[3] },
  error: { ...text.smallStrong, color: tokens.color.danger },
})
