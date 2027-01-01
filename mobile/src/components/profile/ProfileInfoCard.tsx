import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { changePassword, updateProfile } from '../../api/profile'
import { useI18n } from '../../i18n/useI18n'
import { currentPasswordError, languages, nicknameError, passwordError, type MessageKey, type Profile } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Card, IconButton, IconTile, type IconName, type Tone } from '../ui'
import { FieldsForm } from './FieldsForm'
import { LanguageForm } from './LanguageForm'

// "My info" (docs/specs/profile.md): one row per field, edited in place, one row at a time. The app edits nickname,
// password and language (docs/specs/mobile-app.md, "Profile"); email is shown, and changed on the website.

type RowId = 'nickname' | 'email' | 'password' | 'language'
type RowStatus = { row: RowId; message: MessageKey }

/** Each row's icon on its own colour tile. */
const ROW_ICONS: Record<RowId, { icon: IconName; tone: Tone }> = {
  nickname: { icon: 'user', tone: 'coral' },
  email: { icon: 'mail', tone: 'purple' },
  password: { icon: 'key', tone: 'sun' },
  language: { icon: 'globe', tone: 'sky' },
}

const STATUS_MS = 4000
/** The password message is longer: it stays a little longer. */
const LONG_STATUS_MS = 7000

type ProfileInfoCardProps = {
  profile: Profile
  /** After a save, with the new profile: the screen shows it and updates the session (and the language). */
  onChange: (profile: Profile) => Promise<void>
}

export function ProfileInfoCard({ profile, onChange }: ProfileInfoCardProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState<RowId | null>(null)
  const [status, setStatus] = useState<RowStatus | null>(null)

  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(null), status.message === 'profile.passwordChanged' ? LONG_STATUS_MS : STATUS_MS)
    return () => clearTimeout(timer)
  }, [status])

  const saved = async (row: RowId, next: Profile, message: MessageKey = 'profile.saved') => {
    await onChange(next)
    setOpen(null)
    setStatus({ row, message })
  }
  const edit = (row: RowId) => {
    setStatus(null)
    setOpen(row)
  }
  const close = () => setOpen(null)
  const languageName = languages.find((l) => l.code === profile.preferredLang)?.name ?? profile.preferredLang

  const forms: Record<Exclude<RowId, 'email'>, ReactNode> = {
    nickname: (
      <FieldsForm
        onCancel={close}
        fields={[{ name: 'nickname', label: t('profile.nickname'), autoComplete: 'nickname', initial: profile.nickname, validate: nicknameError, errorField: 'nickname' }]}
        submit={async ({ nickname = '' }) => saved('nickname', await updateProfile({ nickname: nickname.trim() }))}
      />
    ),
    password: (
      <FieldsForm
        onCancel={close}
        fields={[
          { name: 'currentPassword', label: t('profile.currentPassword'), secure: true, autoComplete: 'current-password', validate: currentPasswordError, errorField: 'currentPassword' },
          { name: 'newPassword', label: t('profile.newPassword'), secure: true, autoComplete: 'new-password', hint: t('signin.passwordHint'), validate: passwordError, errorField: 'password' },
        ]}
        submit={async ({ currentPassword = '', newPassword = '' }) =>
          saved('password', await changePassword({ currentPassword, newPassword }), 'profile.passwordChanged')
        }
      />
    ),
    language: (
      <LanguageForm current={profile.preferredLang} onCancel={close} submit={async (lang) => saved('language', await updateProfile({ lang }))} />
    ),
  }

  const rows: { id: RowId; label: MessageKey; value: string; editable: boolean }[] = [
    { id: 'nickname', label: 'profile.nickname', value: profile.nickname, editable: true },
    { id: 'email', label: 'profile.email', value: profile.email, editable: false },
    { id: 'password', label: 'profile.password', value: '••••••••', editable: true },
    { id: 'language', label: 'profile.language', value: languageName, editable: true },
  ]

  return (
    <>
    <Card title={t('profile.infoTitle')} style={styles.card}>
      {rows.map((row) => {
        const editing = open === row.id && row.id !== 'email'
        return (
          <View key={row.id} style={styles.row}>
            <View style={styles.view}>
              <IconTile {...ROW_ICONS[row.id]} />
              <View style={styles.text}>
                <Text style={styles.label}>{t(row.label)}</Text>
                {editing ? null : <Text style={styles.value}>{row.value}</Text>}
              </View>
              {row.editable && !editing ? (
                <IconButton icon="edit" accessibilityLabel={t('profile.editField', { field: t(row.label) })} onPress={() => edit(row.id)} />
              ) : null}
            </View>
            {editing ? forms[row.id as Exclude<RowId, 'email'>] : null}
            {status?.row === row.id ? (
              <Text role="status" accessibilityLiveRegion="polite" style={styles.status}>
                ✓ {t(status.message)}
              </Text>
            ) : null}
          </View>
        )
      })}
    </Card>
    <Text style={styles.private}>{t('profile.private')}</Text>
    </>
  )
}

const styles = StyleSheet.create({
  card: { gap: 0 },
  private: { ...text.small, textAlign: 'center' },
  row: { gap: tokens.space[3], paddingVertical: tokens.space[3] },
  view: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  text: { flex: 1 },
  label: text.small,
  value: { ...text.strong, color: tokens.color.ink },
  status: { ...text.smallStrong, color: tokens.color['green-ink'] },
})
