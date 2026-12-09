import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { getProfile } from '../../../api/profile'
import { useAuth } from '../../../auth/useSession'
import { useLoad } from '../../../components/data/useLoad'
import { DeleteAccount } from '../../../components/profile/DeleteAccount'
import { ProfileInfoCard } from '../../../components/profile/ProfileInfoCard'
import { Button, ErrorState, Screen, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { LEARN_PATH } from '../../../navigation/paths'
import { ACCOUNT_DELETED_NOTICE, initialOf, shortDate, type Profile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'

// The Profile tab (docs/specs/profile.md, docs/specs/mobile-app.md): the student's own info, edited in place, the
// tour again, sign out and delete. Never an admin entry, whoever signs in.

/** Home runs the coach marks on demand with this (docs/specs/product-tour.md, "On demand"). */
const TOUR_PATH = `${LEARN_PATH}?tour=1`
/** The initial's circle: the web's larger profile-page__avatar (profile.css). */
const AVATAR_SIZE = 60

export default function ProfileScreen() {
  const { t } = useI18n()
  const { load, reload } = useLoad('profile', getProfile)
  const [edited, setEdited] = useState<Profile | null>(null)
  const profile = edited ?? (load.kind === 'ready' ? load.data : null)

  return (
    <Screen>
      {load.kind === 'loading' ? <Spinner label={t('profile.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'profile.errorTitle')} onRetry={reload} />
      ) : null}
      {profile ? <ProfileBody profile={profile} onEdited={setEdited} /> : null}
    </Screen>
  )
}

function ProfileBody({ profile, onEdited }: { profile: Profile; onEdited: (profile: Profile) => void }) {
  const { t, lang, setLang } = useI18n()
  const { refresh, signOut, markSignedOut } = useAuth()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const onChange = async (next: Profile) => {
    onEdited(next)
    // The language goes through the profile, so the server keeps it (preferredLang) and the next launch agrees.
    if (next.preferredLang !== lang) await setLang(next.preferredLang)
    // The session's user (greetings, userLang) follows the saved profile.
    await refresh()
  }

  const onSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    // The tabs' RequireSession then leaves for sign-in.
    await signOut()
  }

  const onDeleted = async () => {
    await markSignedOut()
    router.replace(`/?notice=${ACCOUNT_DELETED_NOTICE}` as Href)
  }

  return (
    <>
      <View style={styles.head}>
        <View style={styles.avatar} aria-hidden>
          <Text style={styles.initial}>{initialOf(profile.nickname)}</Text>
        </View>
        <View style={styles.headText}>
          <Text role="heading" style={styles.name}>
            {profile.nickname}
          </Text>
          <Text style={styles.since}>{t('profile.memberSince', { date: shortDate(profile.createdAt, lang) })}</Text>
        </View>
      </View>
      <ProfileInfoCard profile={profile} onChange={onChange} />
      <Button label={t('tour.take')} variant="ghost" onPress={() => router.navigate(TOUR_PATH as Href)} />
      <Button label={t('profile.signOut')} onPress={() => void onSignOut()} disabled={signingOut} />
      <DeleteAccount onDeleted={onDeleted} />
    </>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.color.green,
    borderWidth: 1,
    borderColor: tokens.color.ink,
  },
  initial: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  headText: { flex: 1, gap: tokens.space[1] },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  since: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
