import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type LifeScienceCourseDetail, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Pill } from '../ui'
import { Cover } from './Cover'
import { difficultyStars, lifeTopics } from './lifeDisplay'

const NUMBER_SIZE = 28

/** A course's header and its lesson titles, as plain text: there are no lesson screens yet (spec FR-2). */
export function CourseDetailView({ course }: { course: LifeScienceCourseDetail }) {
  const { t, lang } = useI18n()
  const topic = lifeTopics[course.topic]
  const count = course.lessons.length
  const lessonsKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'life.lessons_one' : 'life.lessons_other'
  const age = t(`ageGroup.${course.ageGroup}` as MessageKey)
  const level = t(`difficulty.${course.difficulty}` as MessageKey)

  return (
    <View style={styles.main}>
      <Cover url={course.coverImage.url} alt={course.coverImage.alt} />
      <Pill label={t(topic.labelKey)} tone={topic.tone} />
      <Text style={styles.meta} accessibilityLabel={`${t('cases.minutes', { n: course.estimatedMinutes })} · ${t(lessonsKey, { count })} · ${age} · ${level}`}>
        {t('cases.minutes', { n: course.estimatedMinutes })} · {t(lessonsKey, { count })} · {age} · {difficultyStars(course.difficulty)}
      </Text>
      <Text role="heading" style={styles.title}>
        {course.name}
      </Text>
      <Text style={styles.lead}>{course.shortDescription}</Text>

      <Text role="heading" style={styles.section}>
        {t('life.whatYouLearn')}
      </Text>
      <View role="list" style={styles.lessons}>
        {course.lessons.map((lesson) => (
          <View key={lesson.position} role="listitem" style={styles.lesson}>
            <View style={styles.number} aria-hidden>
              <Text style={styles.numberText}>{lesson.position}</Text>
            </View>
            <Text testID="lesson-title" style={styles.lessonTitle}>
              {lesson.title}
            </Text>
          </View>
        ))}
      </View>
      <Text style={styles.soon}>{t('life.lessonsSoon')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[3] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  section: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink, marginTop: tokens.space[3] },
  lessons: { gap: tokens.space[2] },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: NUMBER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  numberText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  lessonTitle: { flex: 1, fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  soon: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
