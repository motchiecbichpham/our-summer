import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { changePassword, updateProfile } from '../../api/profile'
import { useI18n } from '../../i18n/useI18n'
import { currentPasswordError, languages, nicknameError, passwordError, type MessageKey, type Profile } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'
import { FieldsForm } from './FieldsForm'
import { LanguageForm } from './LanguageForm'

// "My info" (docs/specs/profile.md): one row per field, edited in place, one row at a time. The app edits nickname,
// password and language (docs/specs/mobile-app.md, "Profile"); email is shown, and changed on the website.

type RowId = 'nickname' | 'email' | 'password' | 'language'
type RowStatus = { row: RowId; message: MessageKey }
type IconName = keyof typeof Ionicons.glyphMap

/** Each row's icon on its own colour tile (the mockup's blue, amber, pink and green, as the app's pastel tokens). */
const ROW_ICONS: Record<RowId, { name: IconName; tile: string }> = {
  nickname: { name: 'person-outline', tile: tokens.color.blue },
  email: { name: 'mail-outline', tile: tokens.color.amber },
  password: { name: 'lock-closed-outline', tile: tokens.color.red },
  language: { name: 'globe-outline', tile: tokens.color.green },
}
const ICON_TILE = 44
const ROW_ICON_SIZE = 22
const LOCK_ICON_SIZE = 14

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

  const rows: { id: RowId; label: MessageKey; value: string; action: MessageKey | null }[] = [
    { id: 'nickname', label: 'profile.nickname', value: profile.nickname, action: 'profile.edit' },
    { id: 'email', label: 'profile.email', value: profile.email, action: null },
    { id: 'password', label: 'profile.password', value: '••••••••', action: 'profile.change' },
    { id: 'language', label: 'profile.language', value: languageName, action: 'profile.edit' },
  ]

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('profile.infoTitle')}</Text>
        <View style={styles.privateNote}>
          <Ionicons name="lock-closed-outline" size={LOCK_ICON_SIZE} color={tokens.color.muted} aria-hidden />
          <Text style={styles.private}>{t('profile.private')}</Text>
        </View>
      </View>
      {rows.map((row) => {
        const editing = open === row.id && row.id !== 'email'
        return (
          <View key={row.id} style={styles.row}>
            <View style={styles.view}>
              <View style={[styles.tile, { backgroundColor: ROW_ICONS[row.id].tile }]} aria-hidden>
                <Ionicons name={ROW_ICONS[row.id].name} size={ROW_ICON_SIZE} color={tokens.color.ink} />
              </View>
              <View style={styles.text}>
                <Text style={styles.label}>{t(row.label)}</Text>
                {editing ? null : <Text style={styles.value}>{row.value}</Text>}
              </View>
              {row.action && !editing ? (
                <Button
                  label={t(row.action)}
                  accessibilityLabel={t('profile.editField', { field: t(row.label) })}
                  variant="ghost"
                  onPress={() => edit(row.id)}
                />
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
  )
}

const styles = StyleSheet.create({
  card: { gap: 0, backgroundColor: tokens.color.raised, borderWidth: 2, borderColor: tokens.color['line-soft'] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2], paddingBottom: tokens.space[3] },
  eyebrow: { fontFamily: fontFamily.bold, fontSize: tokens.font.xs, letterSpacing: 1, textTransform: 'uppercase', color: tokens.color.muted },
  privateNote: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: tokens.space[1] },
  private: { flexShrink: 1, fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.muted },
  row: { gap: tokens.space[3], paddingVertical: tokens.space[3], borderTopWidth: 1, borderTopColor: tokens.color.line },
  view: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  tile: { width: ICON_TILE, height: ICON_TILE, borderRadius: tokens.radius.default, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: tokens.space[1] },
  label: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.muted },
  value: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  status: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.success },
})
