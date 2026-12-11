import { Link, useLocalSearchParams, type Href } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { CourseDetailView } from '../../../../components/lifeScience/CourseDetailView'
import { useCourse, type CourseState } from '../../../../components/lifeScience/useCourse'
import { ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { LIFE_SCIENCE_PATH } from '../../../../navigation/paths'
import { fontFamily } from '../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../theme/tokens'

// A Life Science course (docs/specs/life-science-course-detail.md): header and lesson titles. Back goes to the list.

export default function LifeScienceCourseScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { state, reload } = useCourse(slug, lang)
  return (
    <Screen>
      <Link href={LIFE_SCIENCE_PATH as Href} role="link" accessibilityLabel={t('life.backToList')} style={styles.back}>
        {t('life.backToList')}
      </Link>
      <Body state={state} reload={reload} />
    </Screen>
  )
}

function Body({ state, reload }: { state: CourseState; reload: () => void }) {
  const { t } = useI18n()
  switch (state.kind) {
    case 'loading':
      return <Spinner label={t('life.courseLoading')} />
    case 'notFound':
      return <Text style={styles.message}>{t('life.notFound')}</Text>
    case 'error':
      return <ErrorState message={t(state.offline ? 'mobile.offline' : 'life.courseErrorBody')} onRetry={reload} />
    case 'ready':
      return <CourseDetailView course={state.course} />
  }
}

const styles = StyleSheet.create({
  back: {
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: tokens.space[3],
    fontFamily: fontFamily.bold,
    fontSize: tokens.font.md,
    color: tokens.color.ink,
  },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
