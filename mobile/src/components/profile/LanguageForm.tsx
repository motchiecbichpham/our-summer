import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { languages, type LangCode } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { FormActions } from './FieldsForm'
import { useSubmit } from './useSubmit'

type LanguageFormProps = { current: LangCode; submit: (lang: LangCode) => Promise<void>; onCancel: () => void }

/** English, Français, Tiếng Việt, each in its own language (docs/specs/profile.md), then Save and Cancel. */
export function LanguageForm({ current, submit, onCancel }: LanguageFormProps) {
  const [choice, setChoice] = useState<LangCode>(current)
  const { pending, formError, run } = useSubmit(() => undefined)

  return (
    <View style={styles.form}>
      <View role="radiogroup" style={styles.options}>
        {languages.map((l) => {
          const selected = choice === l.code
          return (
            <Pressable
              key={l.code}
              role="radio"
              accessibilityLabel={l.name}
              accessibilityLanguage={l.code}
              accessibilityState={{ checked: selected, disabled: pending }}
              disabled={pending}
              onPress={() => setChoice(l.code)}
              style={[styles.option, selected ? styles.selected : null]}
            >
              <Text style={styles.label}>{l.name}</Text>
            </Pressable>
          )
        })}
      </View>
      <FormActions pending={pending} formError={formError} onSave={() => void run(() => submit(choice))} onCancel={onCancel} />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: tokens.space[3] },
  options: { gap: tokens.space[2] },
  option: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  selected: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
