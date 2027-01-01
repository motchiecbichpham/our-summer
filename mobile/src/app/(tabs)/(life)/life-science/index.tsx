import { StyleSheet, Text } from 'react-native'

import { CourseCard } from '../../../../components/lifeScience/CourseCard'
import { LifeTabs } from '../../../../components/lifeScience/LifeTabs'
import { useCourseList, type CourseListState } from '../../../../components/lifeScience/useCourseList'
import { Button, EmptyState, ErrorState, Spinner } from '../../../../components/ui'
import { ScenePage, TitleHero } from '../../../../components/layout'
import { useI18n } from '../../../../i18n/useI18n'
import { text } from '../../../../theme/text'

// The Life tab: the Life Science list (docs/specs/life-science-list.md): a course per card, 12 a page. The spec has no search or
// filters, so there are none here either; "Show more" loads the next page into the same list. The exercises are its other tab.

const HERO_HEIGHT = 205

export default function LifeScienceListScreen() {
  const { t, lang } = useI18n()
  const { state, loadMore, reload } = useCourseList(lang)
  return (
    <ScenePage scene="life" heroHeight={HERO_HEIGHT} hero={<TitleHero title={t('nav.life')} subtitle={t('life.heading')} />}>
      <LifeTabs active="courses" />
      <Body state={state} loadMore={loadMore} reload={reload} />
    </ScenePage>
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
      <Text role="heading" accessibilityLiveRegion="polite" style={styles.count}>
        {t(plural, { count: state.total })}
      </Text>
      {state.items.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
      {state.moreFailed ? (
        <ErrorState message={t('life.errorBody')} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
      ) : state.hasMore ? (
        <Button label={t('mobile.loadMore')} variant="secondary" onPress={loadMore} disabled={state.loadingMore} />
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  count: text.heading,
})
