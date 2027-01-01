import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { getStars } from '../../../api/stars'
import { useFocusedLoad } from '../../../components/data/useLoad'
import { ScenePage } from '../../../components/layout'
import { LevelCard } from '../../../components/stars/LevelCard'
import { StarRecent } from '../../../components/stars/StarRecent'
import { StarRulesCard } from '../../../components/stars/StarRulesCard'
import { ToyImage } from '../../../components/stars/ToyImage'
import { ToyShelf } from '../../../components/stars/ToyShelf'
import { Button, Card, ErrorState, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { WEEK_PATH } from '../../../navigation/paths'
import { type StarSummary } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'

// The Toy box tab (docs/specs/achievements.md, "Achievements page"): the newest toy awake, the level, the toys on their
// shelves, the way to the week's progress, how to earn stars and the latest awards, all from GET /api/stars. Shown
// again (after a mission), it refreshes.

const HERO_HEIGHT = 283
const TOY_SIZE = 184

export default function ToyBoxScreen() {
  const { t, lang } = useI18n()
  const { load, reload } = useFocusedLoad(`stars:${lang}`, (signal) => getStars(lang, signal))

  return (
    <ScenePage scene="toyBox" heroHeight={HERO_HEIGHT} body="open" hero={<Hero summary={load.kind === 'ready' ? load.data : null} />}>
      {load.kind === 'loading' ? (
        <Card>
          <Spinner label={t('achievements.loading')} />
        </Card>
      ) : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'achievements.error')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <ToyBox summary={load.data} /> : null}
    </ScenePage>
  )
}

function Hero({ summary }: { summary: StarSummary | null }) {
  const { t } = useI18n()
  const toy = summary?.levels.find((l) => l.level === summary.level)
  return (
    <View style={styles.hero}>
      <Text role="heading" style={styles.title}>
        {t('achievements.shelf')}
      </Text>
      {toy ? <ToyImage url={toy.imageUrl} size={TOY_SIZE} /> : null}
    </View>
  )
}

function ToyBox({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const router = useRouter()
  return (
    <>
      <LevelCard summary={summary} />
      <ToyShelf summary={summary} />
      <Button icon="chart" variant="secondary" role="link" label={t('mobile.toys.week')} onPress={() => router.push(WEEK_PATH as Href)} />
      <StarRulesCard />
      <StarRecent summary={summary} />
    </>
  )
}

const styles = StyleSheet.create({
  hero: { flexGrow: 1, alignItems: 'center', justifyContent: 'space-between', paddingTop: tokens.space[2], paddingBottom: tokens.space[2] },
  title: text.title,
})
