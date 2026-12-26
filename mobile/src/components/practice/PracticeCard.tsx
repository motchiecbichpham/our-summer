import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiModes, type MessageKey, type PracticeItem } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Cover, COVER_ASPECT_RATIO } from '../lifeScience/Cover'
import { Card, Icon, type IconName } from '../ui'
import { practiceItemView } from './practiceItem'

const STATUS_SIZE = 36
const PRESSED_OPACITY = 0.7

type StatusView = { icon: IconName; color: string; labelKey: MessageKey }
const STATUS: Record<PracticeItem['status'], StatusView> = {
  in_progress: { icon: 'inProgress', color: tokens.color.amber, labelKey: 'practiceList.statusInProgress' },
  finished: { icon: 'check', color: tokens.color.green, labelKey: 'practiceList.statusFinished' },
}

/** One started item: its cover with the progress icon, type, title and description. The whole card opens it. */
export function PracticeCard({ item }: { item: PracticeItem }) {
  const { t } = useI18n()
  const router = useRouter()
  const { title, description, typeKey, path } = practiceItemView(item)
  const card = (
    <Card>
      <View>
        <PracticeCover item={item} />
        <StatusIcon status={item.status} />
      </View>
      <Text style={styles.type}>{t(typeKey)}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </Card>
  )
  // The progress icon has no text, so the card's name says it.
  const label = `${title}, ${t(STATUS[item.status].labelKey)}, ${description}`
  if (!path) {
    return (
      <View accessible accessibilityLabel={label}>
        {card}
      </View>
    )
  }
  return (
    <Pressable
      role="link"
      accessibilityLabel={label}
      onPress={() => router.push(path as Href)}
      style={({ pressed }) => (pressed ? styles.pressed : null)}
    >
      {card}
    </Pressable>
  )
}

/** At the cover's top right: a green check when done, an amber hourglass while doing. */
function StatusIcon({ status }: { status: PracticeItem['status'] }) {
  const { icon, color } = STATUS[status]
  return (
    <View testID={`practice-status-${status}`} aria-hidden style={[styles.status, { backgroundColor: color }]}>
      <Icon name={icon} bold />
    </View>
  )
}

/**
 * The item's cover, as on the web's Practice cards: an experiment's or a case study's image; an AI lesson has none, so
 * its number and mode emoji (the web's AI lesson cover).
 */
function PracticeCover({ item }: { item: PracticeItem }) {
  if (item.type === 'experiment') return <Cover url={item.experiment.coverImage.url} alt={item.experiment.coverImage.alt} />
  if (item.type === 'case_study') return <Cover url={item.caseStudy.coverImage.url} alt={item.caseStudy.coverImage.alt} />
  return (
    <View testID="practice-ai-cover" style={styles.aiCover} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text style={styles.aiNumber}>{item.aiLesson.number}</Text>
      <Text style={styles.aiEmoji}>{aiModes[item.aiLesson.mode].emoji}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pressed: { opacity: PRESSED_OPACITY },
  status: {
    position: 'absolute',
    top: tokens.space[2],
    right: tokens.space[2],
    width: STATUS_SIZE,
    height: STATUS_SIZE,
    borderRadius: STATUS_SIZE / 2,
    borderWidth: 1.5,
    borderColor: tokens.color.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiCover: {
    width: '100%',
    aspectRatio: COVER_ASPECT_RATIO,
    borderRadius: tokens.radius.default,
    backgroundColor: tokens.color['bg-2'],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[3],
  },
  aiNumber: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  aiEmoji: { fontSize: tokens.font.xl },
  type: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  description: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
