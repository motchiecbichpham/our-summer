import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiLessonPath, aiModes, aiStatusLabel, type AiLessonSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Card, Pill } from '../ui'
import { statusTones } from './aiDisplay'

/** One AI lesson in the list: number, mode, title, summary, minutes, status and the recall chip; the card opens it. */
export function AiLessonCard({ lesson }: { lesson: AiLessonSummary }) {
  const { t } = useI18n()
  const router = useRouter()
  const mode = aiModes[lesson.mode]
  const status = aiStatusLabel(lesson.status)
  const open = () => router.push(aiLessonPath(lesson.slug) as Href)

  return (
    <Pressable role="link" accessibilityLabel={lesson.title} onPress={open} style={styles.press}>
      <Card>
        <View style={styles.head}>
          <Text style={styles.number} aria-hidden>
            {lesson.number} {mode.emoji}
          </Text>
          <Text style={styles.meta}>
            {t('ai.list.lessonN', { n: lesson.number })} · {t(mode.labelKey)} · {t('cases.minutes', { n: lesson.minutes })}
          </Text>
        </View>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.summary}>{lesson.summary}</Text>
        {lesson.hasActivity ? null : <Text style={styles.meta}>{t('caseStudy.comingSoon')}</Text>}
        <View style={styles.badges}>
          {status ? <Pill label={status.icon ? `${status.icon} ${t(status.labelKey)}` : t(status.labelKey)} tone={statusTones[status.status]} /> : null}
          {lesson.recallDue ? (
            <Pressable role="link" accessibilityLabel={t('learn.chip')} onPress={open} style={styles.chip}>
              <Pill label={t('learn.chip')} tone="violet" />
            </Pressable>
          ) : null}
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { minHeight: MIN_TOUCH_TARGET },
  head: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  number: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  summary: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.space[2] },
  chip: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
})
