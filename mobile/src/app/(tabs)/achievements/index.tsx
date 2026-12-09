import { StyleSheet, Text } from 'react-native'

import { getStars } from '../../../api/stars'
import { useFocusedLoad } from '../../../components/data/useLoad'
import { StarCurrent } from '../../../components/stars/StarCurrent'
import { StarRecent } from '../../../components/stars/StarRecent'
import { StarRulesCard } from '../../../components/stars/StarRulesCard'
import { ToyShelf } from '../../../components/stars/ToyShelf'
import { ErrorState, Screen, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'

// The toy box (docs/specs/achievements.md, "Achievements page"): the level, the 8 toys, how to earn stars and the
// latest awards, all from GET /api/stars. Shown again (after a mission), it refreshes.

export default function AchievementsScreen() {
  const { t, lang } = useI18n()
  const { load, reload } = useFocusedLoad(`stars:${lang}`, (signal) => getStars(lang, signal))

  return (
    <Screen>
      <Text role="heading" style={styles.title}>
        {t('achievements.title')}
      </Text>
      {load.kind === 'loading' ? <Spinner label={t('achievements.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'achievements.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? (
        <>
          <StarCurrent summary={load.data} />
          <ToyShelf summary={load.data} />
          <StarRulesCard />
          <StarRecent summary={load.data} />
        </>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
})
