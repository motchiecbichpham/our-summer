import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiCtaKey, aiLessonPath, aiModes, aiStatusLabel, type AiLessonSummary } from '../../shared'
import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Button, Icon, IconTile, Pill } from '../ui'
import { modeViews } from './aiDisplay'

const TILE_SIZE = 52
const CHECK_SIZE = 30
const PRESSED_OPACITY = 0.75

/** One AI lesson in the list; the card opens it. `current`: the next one to do also shows its summary and a button. */
export function AiLessonCard({ lesson, current = false }: { lesson: AiLessonSummary; current?: boolean }) {
  const { t } = useI18n()
  const router = useRouter()
  const mode = aiModes[lesson.mode]
  const open = () => router.push(aiLessonPath(lesson.slug) as Href)
  const meta = [t('ai.list.lessonN', { n: lesson.number }), t(mode.labelKey), t('cases.minutes', { n: lesson.minutes })].join(' · ')
  const status = aiStatusLabel(lesson.status)

  return (
    <View style={[styles.card, current ? styles.current : null]}>
      <Pressable
        role="link"
        accessibilityLabel={lesson.title}
        accessibilityHint={[meta, status ? t(status.labelKey) : null].filter(Boolean).join(', ')}
        onPress={open}
        style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
      >
        <IconTile {...modeViews[lesson.mode]} size={TILE_SIZE} />
        <View style={styles.words}>
          <Text style={text.small}>{meta}</Text>
          <Text style={text.cardTitle}>{lesson.title}</Text>
          {lesson.hasActivity ? null : <Text style={text.small}>{t('caseStudy.comingSoon')}</Text>}
        </View>
        {lesson.status === 'finished' ? (
          <View testID="lesson-finished" style={styles.check}>
            <Icon name="check" size={18} color={tokens.color.surface} />
          </View>
        ) : current ? null : (
          <Icon name="next" color={tokens.color.muted} />
        )}
      </Pressable>
      {lesson.recallDue ? (
        <Pressable role="link" accessibilityLabel={t('learn.chip')} onPress={open} style={styles.recall}>
          <Pill icon="suggestion" label={t('learn.chip')} tone="purple" />
        </Pressable>
      ) : null}
      {current ? (
        <>
          <Text style={text.body}>{lesson.summary}</Text>
          <Button label={t(aiCtaKey(lesson.status))} onPress={open} />
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: tokens.space[3], padding: 11, borderRadius: tokens.radius.card, borderWidth: 3, borderColor: tokens.color.surface, backgroundColor: tokens.color.surface, ...shadows.card },
  current: { borderColor: tokens.color.sun, paddingBottom: tokens.space[4] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pressed: { opacity: PRESSED_OPACITY },
  words: { flex: 1, gap: 1 },
  check: { width: CHECK_SIZE, height: CHECK_SIZE, borderRadius: CHECK_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color['green-ink'] },
  recall: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
})
