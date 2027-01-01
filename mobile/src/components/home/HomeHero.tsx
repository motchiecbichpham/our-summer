import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { getStars } from '../../api/stars'
import { useI18n } from '../../i18n/useI18n'
import { ACHIEVEMENTS_PATH, PROFILE_PATH } from '../../navigation/paths'
import { languages, levelProgress, type StarSummary } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { SpeechBubble } from '../brand/SpeechBubble'
import { useFocusedLoad } from '../data/useLoad'
import { ToyImage } from '../stars/ToyImage'
import { Chip, ProgressBar } from '../ui'

const PIN_WIDTH = 126
const TOY_SIZE = 32
const LEVEL_BAR = { width: 64, height: 6 }

/** The top of Home: the level, the stars and the language as chips, then Pin saying hello. */
export function HomeHero({ nickname }: { nickname: string }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  // Extra to the page: while it loads, or if it fails, its two chips are left out.
  const { load } = useFocusedLoad(`home-stars:${lang}`, (signal) => getStars(lang, signal))
  const language = languages.find((l) => l.code === lang)?.name ?? lang
  return (
    <>
      <View style={styles.chips}>
        {load.kind === 'ready' ? <StarChips summary={load.data} /> : null}
        <View style={styles.language}>
          <Chip icon="globe" role="link" label={lang.toUpperCase()} accessibilityLabel={t('mobile.home.language', { name: language })} onPress={() => router.navigate(PROFILE_PATH as Href)} />
        </View>
      </View>
      <View style={styles.hello}>
        <View style={styles.bubble}>
          <SpeechBubble>
            <Text role="heading" style={text.lead}>
              {t('start.greeting', { name: nickname })}
            </Text>
            <Text style={styles.line}>{t('mobile.home.subtitle')}</Text>
          </SpeechBubble>
        </View>
        <PinPicture width={PIN_WIDTH} />
      </View>
    </>
  )
}

function StarChips({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const router = useRouter()
  const openToyBox = () => router.navigate(ACHIEVEMENTS_PATH as Href)
  const toy = summary.levels.find((l) => l.level === summary.level)
  const progress = levelProgress(summary.total, summary.levels)
  const level = t('achievements.level', { n: summary.level })
  return (
    <>
      <Chip role="link" label={level} accessibilityLabel={toy ? `${level}, ${toy.name}` : level} leading={toy ? <ToyImage url={toy.imageUrl} size={TOY_SIZE} /> : undefined} onPress={openToyBox}>
        <View style={styles.level}>
          <Text maxFontSizeMultiplier={1} style={text.smallStrong}>
            {level}
          </Text>
          <ProgressBar ratio={progress ? progress.bar.value / progress.bar.max : 1} color="coral" height={LEVEL_BAR.height} style={{ width: LEVEL_BAR.width }} />
        </View>
      </Chip>
      <Chip role="link" icon="star" label={String(summary.total)} accessibilityLabel={t('stars.total', { n: summary.total })} onPress={openToyBox} />
    </>
  )
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: tokens.space[2], paddingHorizontal: tokens.space[5], paddingTop: tokens.space[2] },
  language: { marginLeft: 'auto' },
  level: { gap: 2 },
  hello: { flexGrow: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: tokens.space[4], paddingHorizontal: tokens.space[5], paddingTop: tokens.space[3], paddingBottom: tokens.space[3] },
  bubble: { flexShrink: 1, alignSelf: 'center' },
  line: { ...text.body, color: tokens.color.body },
})
