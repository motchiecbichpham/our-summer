import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiModes, relativeTime, shortDate, type PracticeItem } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Cover, COVER_ASPECT_RATIO } from '../lifeScience/Cover'
import { Button, Card, Pill } from '../ui'
import { practiceItemView } from './practiceItem'

/** One started item (docs/specs/practice.md, "Parts"): type, title, status, the time line and the action. */
export function PracticeCard({ item }: { item: PracticeItem }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const view = practiceItemView(item)
  const finished = item.status === 'finished'
  const when = finished && item.finishedAt ? item.finishedAt : item.lastOpenedAt
  const recallDue = item.type !== 'case_study' && item.recallDue
  const go = (path: string) => router.push(path as Href)
  const { detailPath, actionPath } = view

  return (
    <Card>
      <PracticeCover item={item} />
      <Text style={styles.type}>{t(view.typeKey)}</Text>
      {detailPath ? (
        <Pressable role="link" accessibilityLabel={view.title} onPress={() => go(detailPath)} style={styles.titleLink}>
          <Text style={styles.title}>{view.title}</Text>
        </Pressable>
      ) : (
        <Text style={styles.title}>{view.title}</Text>
      )}
      <View style={styles.badges}>
        <Pill
          label={finished ? `✓ ${t('practiceList.statusFinished')}` : t('practiceList.statusInProgress')}
          tone={finished ? 'green' : 'amber'}
        />
        {recallDue && detailPath ? (
          // A "Remember it?" round is due (docs/specs/lab-learning-loop.md, 4.5): a quiet pointer to the item's page.
          <Pressable role="link" accessibilityLabel={`${t('learn.chip')} ${view.title}`} onPress={() => go(detailPath)} style={styles.chip}>
            <Pill label={t('learn.chip')} tone="violet" />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.time}>
        {finished
          ? t('practiceList.finishedOn', { date: shortDate(when, lang) })
          : t('practiceList.opened', { time: relativeTime(when, lang) })}
      </Text>
      {actionPath ? (
        <Button
          label={t(view.actionKey)}
          accessibilityLabel={`${t(view.actionKey)} ${view.title}`}
          variant={finished ? 'ghost' : 'pop'}
          onPress={() => go(actionPath)}
          style={styles.action}
        />
      ) : null}
    </Card>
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
  titleLink: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.space[2] },
  chip: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  time: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  action: { alignSelf: 'flex-start' },
})
