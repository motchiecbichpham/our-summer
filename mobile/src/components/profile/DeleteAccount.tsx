import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { deleteAccount } from '../../api/profile'
import { useI18n } from '../../i18n/useI18n'
import { currentPasswordError } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'
import { FieldsForm } from './FieldsForm'

/**
 * "Delete my account" (docs/specs/profile.md): a quiet button under the info card that opens an in-app confirmation
 * with the password, Cancel and Delete. `onDeleted` runs once the server deleted the account.
 */
export function DeleteAccount({ onDeleted }: { onDeleted: () => Promise<void> }) {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return <Button label={t('profile.deleteButton')} variant="ghost" onPress={() => setConfirming(true)} style={styles.open} />
  }
  return (
    <Card highlighted>
      <Text role="heading" style={styles.title}>
        {t('profile.deleteTitle')}
      </Text>
      <Text style={styles.body}>{t('profile.deleteBody')}</Text>
      <View>
        <FieldsForm
          onCancel={() => setConfirming(false)}
          submitLabel={t('profile.deleteButton')}
          fields={[{ name: 'password', label: t('profile.password'), secure: true, autoComplete: 'current-password', validate: currentPasswordError, errorField: 'password' }]}
          submit={async ({ password = '' }) => {
            await deleteAccount(password)
            await onDeleted()
          }}
        />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  open: { alignSelf: 'flex-start' },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.danger },
  body: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
