import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey, type ProfileErrorField } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button, TextField, type TextFieldProps } from '../ui'
import { useSubmit, type FieldErrors } from './useSubmit'

export type FieldSpec = {
  name: string
  label: string
  secure?: boolean
  autoComplete?: TextFieldProps['autoComplete']
  initial?: string
  hint?: string
  /** The shared client check (signInForm, profileRules), run before sending. */
  validate: (value: string) => MessageKey | undefined
  /** The API field whose error shows under this input. */
  errorField: ProfileErrorField
}

type FieldsFormProps = {
  fields: FieldSpec[]
  submit: (values: Record<string, string>) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

const check = (fields: FieldSpec[], values: Record<string, string>): FieldErrors =>
  Object.fromEntries(fields.flatMap((f) => {
    const error = f.validate(values[f.name] ?? '')
    return error ? [[f.name, error]] : []
  }))

/** A row's edit form (docs/specs/profile.md, "My info card"): inputs, Save and Cancel; errors under their input. */
export function FieldsForm({ fields, submit, onCancel, submitLabel }: FieldsFormProps) {
  const { t } = useI18n()
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.initial ?? ''])))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [attempted, setAttempted] = useState(false)
  const { pending, formError, serverErrors, run, clearServerError } = useSubmit((field) => fields.find((f) => f.errorField === field)?.name)

  const change = (name: string, value: string) => {
    const next = { ...values, [name]: value }
    setValues(next)
    if (attempted) setErrors(check(fields, next))
    clearServerError(name)
  }

  const save = () => {
    if (pending) return
    const found = check(fields, values)
    setAttempted(true)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    void run(() => submit(values))
  }

  return (
    <View style={styles.form}>
      {fields.map((f) => {
        const error = errors[f.name] ?? serverErrors[f.name]
        return (
          <TextField
            key={f.name}
            testID={`field-${f.name}`}
            label={f.label}
            value={values[f.name] ?? ''}
            onChangeText={(value) => change(f.name, value)}
            error={error ? t(error) : undefined}
            hint={f.hint}
            secure={f.secure}
            autoComplete={f.autoComplete}
            editable={!pending}
          />
        )
      })}
      <FormActions pending={pending} formError={formError} submitLabel={submitLabel} onSave={save} onCancel={onCancel} />
    </View>
  )
}

type FormActionsProps = { pending: boolean; formError: MessageKey | null; submitLabel?: string; onSave: () => void; onCancel: () => void }

/** The form's message (not tied to a field), then Save (disabled while sending) and Cancel. */
export function FormActions({ pending, formError, submitLabel, onSave, onCancel }: FormActionsProps) {
  const { t } = useI18n()
  return (
    <>
      {formError ? (
        <Text role="alert" style={styles.formError}>
          {t(formError)}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button label={pending ? t('profile.saving') : (submitLabel ?? t('profile.save'))} onPress={onSave} disabled={pending} />
        <Button label={t('profile.cancel')} variant="ghost" onPress={onCancel} disabled={pending} />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  form: { gap: tokens.space[3] },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  formError: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.danger },
})
