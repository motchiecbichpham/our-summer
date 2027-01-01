import { useState } from 'react'

import { fetchExercises } from '../../../../../api/lifeScience'
import { ScenePage, TitleHero } from '../../../../../components/layout'
import { AgeRangeChips } from '../../../../../components/lifeScience/AgeRangeChips'
import { ExerciseCard } from '../../../../../components/lifeScience/ExerciseCard'
import { LifeTabs } from '../../../../../components/lifeScience/LifeTabs'
import { CountedGrid } from '../../../../../components/lists/CountedGrid'
import { LIST_PAGE_SIZE, usePagedList, type PagedListState } from '../../../../../components/lists/usePagedList'
import { Button, EmptyState, ErrorState, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { type ExerciseAgeRange, type LifeScienceExerciseSummary } from '../../../../../shared'

// The Life tab's exercises (docs/specs/life-science-exercises.md): a card each, 12 a page, of one age range or all.

const HERO_HEIGHT = 205

export default function LifeExercisesScreen() {
  const { t, lang } = useI18n()
  const [age, setAge] = useState<ExerciseAgeRange | null>(null)
  const { state, loadMore, reload } = usePagedList(`${lang}:${age ?? 'all'}`, (page, signal) =>
    fetchExercises({ age, page, pageSize: LIST_PAGE_SIZE, lang, signal }),
  )
  return (
    <ScenePage scene="life" heroHeight={HERO_HEIGHT} hero={<TitleHero title={t('nav.life')} subtitle={t('life.heading')} />}>
      <LifeTabs active="exercises" />
      <AgeRangeChips value={age} onChange={setAge} />
      <Body state={state} filtered={age !== null} loadMore={loadMore} reload={reload} />
    </ScenePage>
  )
}

type BodyProps = { state: PagedListState<LifeScienceExerciseSummary>; filtered: boolean; loadMore: () => void; reload: () => void }

function Body({ state, filtered, loadMore, reload }: BodyProps) {
  const { t } = useI18n()
  if (state.kind === 'loading') return <Spinner label={t('exercise.loading')} />
  if (state.kind === 'error') {
    return <ErrorState message={t(state.offline ? 'mobile.offline' : 'exercise.errorBody')} onRetry={reload} />
  }
  if (state.total === 0) return <EmptyState title={t(filtered ? 'exercise.noMatches' : 'exercise.empty')} />
  return (
    <>
      <CountedGrid total={state.total} countOne="exercise.count_one" countOther="exercise.count_other">
        {state.items.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </CountedGrid>
      {state.moreFailed ? (
        <ErrorState message={t('exercise.errorBody')} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
      ) : state.hasMore ? (
        <Button label={t('mobile.loadMore')} variant="secondary" onPress={loadMore} disabled={state.loadingMore} />
      ) : null}
    </>
  )
}
