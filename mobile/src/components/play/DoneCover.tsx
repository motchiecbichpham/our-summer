import { useRouter, type Href } from 'expo-router'
import { type ComponentRef, type ReactNode, type Ref } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { getStars } from '../../api/stars'
import { useI18n } from '../../i18n/useI18n'
import { ACHIEVEMENTS_PATH } from '../../navigation/paths'
import { formatDuration, type MessageKey, type StarLevel, type StarResult } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { useLoad } from '../data/useLoad'
import { ToyImage } from '../stars/ToyImage'
import { Button, Card, StarAmount } from '../ui'
import { PlayCover, type CoverClose } from './PlayCover'

const HERO_HEIGHT = 360
const TOY_SIZE = 200
const PIN_WIDTH = 150

type DoneCoverProps = {
  title: string
  progress: { activeSeconds: number; mistakes: number; attempt: number; bestSeconds: number | null }
  /** The stars of the save that finished the attempt; null after a reload (no stars then). */
  stars: StarResult | null
  close: CoverClose
  boxRef?: Ref<ComponentRef<typeof View>>
  /** What to do next, under the toy box button. */
  children: ReactNode
}

/** The end of an activity, the lab's and the AI lessons': the time, the student's toy, the stars and what comes next. */
export function DoneCover({ title, progress, stars, close, boxRef, children }: DoneCoverProps) {
  const { t, lang } = useI18n()
  const router = useRouter()
  // The toy is extra: while it loads, or if it fails, Pin stands there.
  const { load } = useLoad(`done-stars:${lang}`, (signal) => getStars(lang, signal))
  const summary = load.kind === 'ready' ? load.data : null
  const toy = summary?.levels.find((l) => l.level === (stars?.levelAfter ?? summary.level))
  return (
    <PlayCover
      scene="done"
      heroHeight={HERO_HEIGHT}
      close={close}
      boxRef={boxRef}
      hero={
        <View style={styles.hero}>
          <Text role="heading" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.time}>{t('labDone.time', { time: formatDuration(progress.activeSeconds) })}</Text>
          <View style={styles.toy}>{toy ? <ToyImage url={toy.imageUrl} size={TOY_SIZE} /> : <PinPicture width={PIN_WIDTH} />}</View>
        </View>
      }
    >
      {stars ? <StarsEarned stars={stars} toy={toy} /> : null}
      <View style={styles.facts}>
        <Text style={styles.fact}>{progress.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: progress.mistakes })}</Text>
        {progress.attempt > 1 && progress.bestSeconds !== null ? <Text style={styles.fact}>{t('done.best', { time: formatDuration(progress.bestSeconds) })}</Text> : null}
      </View>
      <Button role="link" label={t('stars.seeToyBox')} onPress={() => router.navigate(ACHIEVEMENTS_PATH as Href)} />
      {children}
    </PlayCover>
  )
}

/** The stars this finish earned, by award, and the toy they woke. */
function StarsEarned({ stars, toy }: { stars: StarResult; toy: StarLevel | undefined }) {
  const { t } = useI18n()
  const earned = stars.awards.reduce((sum, a) => sum + a.stars, 0)
  if (earned === 0) return <Text style={styles.fact}>{t('stars.none')}</Text>
  const wokeUp = toy && stars.levelAfter > stars.levelBefore
  return (
    <>
      <View accessibilityLiveRegion="polite">
        <Text style={styles.lead}>{wokeUp ? t('stars.levelUp', { n: stars.levelAfter, name: toy.name }) : t('stars.earned', { n: earned })}</Text>
        {wokeUp ? <Text style={styles.fact}>{toy.tagline}</Text> : null}
      </View>
      <Card tint="bg">
        {stars.awards.map((a) => (
          <View key={a.kind} style={styles.award}>
            <Text style={styles.awardName}>{t(`stars.award.${a.kind}` as MessageKey)}</Text>
            <StarAmount label={t('stars.plus', { n: a.stars })} />
          </View>
        ))}
      </Card>
    </>
  )
}

const styles = StyleSheet.create({
  hero: { flexGrow: 1, alignItems: 'center', paddingHorizontal: tokens.space[5], marginTop: -tokens.space[2] },
  title: { ...text.display, textAlign: 'center' },
  time: { ...text.strong, color: tokens.color.ink, textAlign: 'center' },
  toy: { flexGrow: 1, justifyContent: 'center' },
  lead: { ...text.lead, textAlign: 'center' },
  facts: { gap: 2 },
  fact: { ...text.body, textAlign: 'center' },
  award: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
  awardName: { ...text.strong, flexShrink: 1, color: tokens.color.ink },
})
