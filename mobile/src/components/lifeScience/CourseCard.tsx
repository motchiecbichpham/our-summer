import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { type LifeScienceCourseSummary, type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { COVER_CARD_HEIGHT, CoverCard } from '../layout'
import { IconText, Pill } from '../ui'
import { lifeTopics } from './lifeDisplay'

const COVER_HEIGHT = 154

/** One course in the list; the whole card opens it. `half`: for a two-column grid, without the description. */
export function CourseCard({ course, half = false }: { course: LifeScienceCourseSummary; half?: boolean }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const topic = lifeTopics[course.topic]
  const lessonsKey = new Intl.PluralRules(lang).select(course.lessonCount) === 'one' ? 'life.lessons_one' : 'life.lessons_other'

  return (
    <CoverCard label={course.name} onPress={() => router.push(`${LIFE_SCIENCE_PATH}/${course.slug}` as Href)} cover={course.coverImage} coverHeight={half ? COVER_CARD_HEIGHT : COVER_HEIGHT}>
      <View style={styles.top}>
        <Pill label={t(topic.labelKey)} tone={topic.tone} />
        <Text style={text.small}>
          {t(`ageGroup.${course.ageGroup}` as MessageKey)} · {t(`difficulty.${course.difficulty}` as MessageKey)}
        </Text>
      </View>
      <Text style={half ? text.cardTitle : text.heading}>{course.name}</Text>
      {half ? null : (
        <Text style={text.body} numberOfLines={2}>
          {course.shortDescription}
        </Text>
      )}
      <IconText icon="timer" text={`${t(lessonsKey, { count: course.lessonCount })} · ${t('cases.minutes', { n: course.estimatedMinutes })}`} style={text.small} />
    </CoverCard>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
})
