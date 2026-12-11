import { StyleSheet, Text } from 'react-native'

import { CourseCard } from '../../../../components/lifeScience/CourseCard'
import { useCourseList, type CourseListState } from '../../../../components/lifeScience/useCourseList'
import { Button, EmptyState, ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// The Life Science list (docs/specs/life-science-list.md): a course per card, 12 a page. The spec has no search or
// filters, so there are none here either; "Show more" loads the next page into the same list.

export default function LifeScienceListScreen() {
  const { t, lang } = useI18n()
  const { state, loadMore, reload } = useCourseList(lang)
  return (
    <Screen>
      <Text role="heading" style={styles.title}>
        {t('nav.life')}
      </Text>
      <Text style={styles.lead}>{t('life.heading')}</Text>
      <Body state={state} loadMore={loadMore} reload={reload} />
    </Screen>
  )
}

type BodyProps = { state: CourseListState; loadMore: () => void; reload: () => void }

function Body({ state, loadMore, reload }: BodyProps) {
  const { t, lang } = useI18n()
  if (state.kind === 'loading') return <Spinner label={t('life.loading')} />
  if (state.kind === 'error') {
    return <ErrorState message={t(state.offline ? 'mobile.offline' : 'life.errorBody')} onRetry={reload} />
  }
  if (state.total === 0) return <EmptyState title={t('life.empty')} />

  const plural = new Intl.PluralRules(lang).select(state.total) === 'one' ? 'life.count_one' : 'life.count_other'
  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.count}>
        {t(plural, { count: state.total })}
      </Text>
      {state.items.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
      {state.moreFailed ? (
        <ErrorState message={t('life.errorBody')} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
      ) : state.hasMore ? (
        <Button label={t('mobile.loadMore')} variant="ghost" onPress={loadMore} disabled={state.loadingMore} />
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  count: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
