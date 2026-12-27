import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { getProfile } from '../../../api/profile'
import { useAuth } from '../../../auth/useSession'
import { useLoad } from '../../../components/data/useLoad'
import { DeleteAccount } from '../../../components/profile/DeleteAccount'
import { ProfileAvatar, ProfileHero } from '../../../components/profile/ProfileHero'
import { ProfileInfoCard } from '../../../components/profile/ProfileInfoCard'
import { SceneSheet } from '../../../components/brand/SceneSheet'
import { Button, ErrorState, Screen, ScreenHeader, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { LEARN_PATH } from '../../../navigation/paths'
import { ACCOUNT_DELETED_NOTICE, shortDate, type Profile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'

// The Profile tab (docs/specs/profile.md, docs/specs/mobile-app.md): the student's own info, edited in place, the
// tour again, sign out and delete. Never an admin entry, whoever signs in.

/** Home runs the coach marks on demand with this (docs/specs/product-tour.md, "On demand"). */
const TOUR_PATH = `${LEARN_PATH}?tour=1`

export default function ProfileScreen() {
  const { t } = useI18n()
  const { load, reload } = useLoad('profile', getProfile)
  const [edited, setEdited] = useState<Profile | null>(null)
  const profile = edited ?? (load.kind === 'ready' ? load.data : null)

  if (profile) return <ProfileBody profile={profile} onEdited={setEdited} />
  return (
    <Screen header={<ScreenHeader title={t('mobile.tab.profile')} />}>
      {load.kind === 'loading' ? <Spinner label={t('profile.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'profile.errorTitle')} onRetry={reload} />
      ) : null}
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

  // The meadow and Pin on top, the avatar rising out of the sheet, then the name, My info and the account actions.
  return (
    <Screen scroll={false} header={<ScreenHeader title={t('mobile.tab.profile')} />}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ProfileHero />
        <SceneSheet>
          <ProfileAvatar nickname={profile.nickname} />
          <View style={styles.head}>
            <Text role="heading" style={styles.name}>
              {profile.nickname}
            </Text>
            <Text style={styles.since}>{t('profile.memberSince', { date: shortDate(profile.createdAt, lang) })}</Text>
          </View>
          <ProfileInfoCard profile={profile} onChange={onChange} />
          <Button label={t('tour.take')} variant="ghost" onPress={() => router.dismissTo(TOUR_PATH as Href)} style={styles.tour} />
          <Button label={t('profile.signOut')} onPress={() => void onSignOut()} disabled={signingOut} />
          <DeleteAccount onDeleted={onDeleted} />
        </SceneSheet>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  scroll: { backgroundColor: tokens.color.sheet },
  content: { flexGrow: 1 },
  head: { alignItems: 'center', gap: tokens.space[1], marginBottom: tokens.space[2] },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink, textAlign: 'center' },
  since: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.muted, textAlign: 'center' },
  tour: { marginTop: tokens.space[2] },
})
