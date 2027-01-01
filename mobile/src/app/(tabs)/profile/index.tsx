import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { getProfile } from '../../../api/profile'
import { getStars } from '../../../api/stars'
import { useAuth } from '../../../auth/useSession'
import { useFocusedLoad, useLoad } from '../../../components/data/useLoad'
import { DeleteAccount } from '../../../components/profile/DeleteAccount'
import { ProfileInfoCard } from '../../../components/profile/ProfileInfoCard'
import { ScenePage } from '../../../components/layout'
import { Avatar, Button, ErrorState, Pill, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { LEARN_PATH } from '../../../navigation/paths'
import { ACCOUNT_DELETED_NOTICE, shortDate, type Profile } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'

// The Me tab (docs/specs/profile.md, docs/specs/mobile-app.md): the student's own info, edited in place, the
// tour again, sign out and delete. Never an admin entry, whoever signs in.

/** Home runs the coach marks on demand with this (docs/specs/product-tour.md, "On demand"). */
const TOUR_PATH = `${LEARN_PATH}?tour=1`

const HERO_HEIGHT = 203
const AVATAR_SIZE = 104
/** The white ring that lifts the circle off the scene. */
const AVATAR_RING = 6

export default function ProfileScreen() {
  const { t } = useI18n()
  const { load, reload } = useLoad('profile', getProfile)
  const [edited, setEdited] = useState<Profile | null>(null)
  const profile = edited ?? (load.kind === 'ready' ? load.data : null)

  if (profile) return <ProfileBody profile={profile} onEdited={setEdited} />
  return (
    <ScenePage scene="me" heroHeight={HERO_HEIGHT}>
      {load.kind === 'loading' ? <Spinner label={t('profile.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'profile.errorTitle')} onRetry={reload} />
      ) : null}
    </ScenePage>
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
    <ScenePage scene="me" heroHeight={HERO_HEIGHT}>
      <View style={styles.head}>
        <Avatar nickname={profile.nickname} size={AVATAR_SIZE} style={styles.avatar} />
        <Text role="heading" style={styles.name}>
          {profile.nickname}
        </Text>
        <StarPills />
        <Text style={text.small}>{t('profile.memberSince', { date: shortDate(profile.createdAt, lang) })}</Text>
      </View>
      <ProfileInfoCard profile={profile} onChange={onChange} />
      <Button icon="tour" label={t('tour.take')} variant="secondary" onPress={() => router.dismissTo(TOUR_PATH as Href)} />
      <Button label={t('profile.signOut')} variant="secondary" onPress={() => void onSignOut()} disabled={signingOut} />
      <DeleteAccount onDeleted={onDeleted} />
    </ScenePage>
  )
}

/** The level and the stars. Extra to the page: left out while they load, or if they fail. */
function StarPills() {
  const { t, lang } = useI18n()
  const { load } = useFocusedLoad(`me-stars:${lang}`, (signal) => getStars(lang, signal))
  if (load.kind !== 'ready') return null
  return (
    <View style={styles.pills}>
      <Pill label={t('achievements.level', { n: load.data.level })} tone="sky" />
      <Pill icon="star" label={t('stars.total', { n: load.data.total })} tone="sun" />
    </View>
  )
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: tokens.space[1] },
  // Half the circle sits over the scene: up past the sheet's padding and its edge.
  avatar: { width: AVATAR_SIZE + AVATAR_RING * 2, height: AVATAR_SIZE + AVATAR_RING * 2, marginTop: -(AVATAR_SIZE / 2 + tokens.space[6]), borderWidth: AVATAR_RING, borderRadius: AVATAR_SIZE, borderColor: tokens.color.surface },
  name: { ...text.title, textAlign: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: tokens.space[2] },
})
