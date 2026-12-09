import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { type LifeScienceCourseSummary, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Card, Pill } from '../ui'
import { Cover } from './Cover'
import { difficultyStars, lifeTopics } from './lifeDisplay'

/** One course in the list; the whole card opens it. */
export function CourseCard({ course }: { course: LifeScienceCourseSummary }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const topic = lifeTopics[course.topic]
  const lessonsKey = new Intl.PluralRules(lang).select(course.lessonCount) === 'one' ? 'life.lessons_one' : 'life.lessons_other'
  const age = t(`ageGroup.${course.ageGroup}` as MessageKey)
  const level = t(`difficulty.${course.difficulty}` as MessageKey)

  return (
    <Pressable
      role="link"
      accessibilityLabel={course.name}
      onPress={() => router.push(`${LIFE_SCIENCE_PATH}/${course.slug}` as Href)}
      style={styles.press}
    >
      <Card>
        <Cover url={course.coverImage.url} alt={course.coverImage.alt} />
        <Pill label={t(topic.labelKey)} tone={topic.tone} />
        <Text style={styles.meta}>
          {t(lessonsKey, { count: course.lessonCount })} · {t('cases.minutes', { n: course.estimatedMinutes })}
        </Text>
        <Text style={styles.name}>{course.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {course.shortDescription}
        </Text>
        <Text style={styles.meta} accessibilityLabel={`${age} · ${level}`}>
          {age} · {difficultyStars(course.difficulty)}
        </Text>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { minHeight: MIN_TOUCH_TARGET },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  desc: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
