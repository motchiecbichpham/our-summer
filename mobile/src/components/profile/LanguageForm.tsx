import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { languages, type LangCode } from '../../shared'
import { tokens } from '../../theme/tokens'
import { FilterChip } from '../ui'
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
        {languages.map((l) => (
          <FilterChip key={l.code} role="radio" label={l.name} accessibilityLanguage={l.code} selected={choice === l.code} disabled={pending} onPress={() => setChoice(l.code)} />
        ))}
      </View>
      <FormActions pending={pending} formError={formError} onSave={() => void run(() => submit(choice))} onCancel={onCancel} />
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: tokens.space[3] },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
})
