import { useEffect } from 'react'
import { fetchExercises } from '../api/lifeScience'
import { type LifeScienceExerciseSummary } from '../api/types'
import { SceneBanner } from '../components/brand'
import { CaseStudyCardSkeleton } from '../components/caseStudies'
import { PageShell } from '../components/layout'
import { AgeRangeFilter, ExerciseCard, EXERCISES_PATH, LifeTabs } from '../components/lifeScience'
import { exerciseQueryCodec } from '../components/lifeScience/exerciseQuery'
import { ListResults, type ListResultsTexts } from '../components/lists/ListResults'
import { type FetchListPage, pastEndPage, usePagedList } from '../components/lists/usePagedList'
import { useI18n } from '../i18n'
import { withChanges } from '../lib/listQuery'

const texts: ListResultsTexts = {
  loading: 'exercise.loading',
  errorBody: 'exercise.errorBody',
  empty: 'exercise.empty',
  noMatches: 'exercise.noMatches',
}

const fetchPage: FetchListPage<LifeScienceExerciseSummary> = (query, lang, pageSize, signal) =>
  fetchExercises({ ages: query.slugs, page: query.page, pageSize, lang, signal })

/** The Life Science exercises, by age (docs/specs/life-science-exercises.md). */
export function LifeScienceExercisesPage() {
  const { t, lang } = useI18n()
  const { scrollRef, headingRef, ...list } = usePagedList(EXERCISES_PATH, exerciseQueryCodec, fetchPage)
  const lastPage = pastEndPage(list.state)
  const { goTo, query } = list

  useEffect(() => {
    if (lastPage !== null) goTo({ ...query, page: lastPage }, true)
  }, [lastPage, goTo, query])

  const count = list.state.status === 'loaded' ? list.state.data.total : null
  const plural = count === null ? null : new Intl.PluralRules(lang).select(count)

  return (
    <PageShell
      activeNavId="life"
      title={
        <p className="topbar__count" aria-live="polite">
          {plural !== null && t(plural === 'one' ? 'exercise.count_one' : 'exercise.count_other', { count: count ?? 0 })}
        </p>
      }
    >
      <main className="home-body" ref={scrollRef}>
        <div className="page-container">
          <SceneBanner
            scene="life"
            title={
              <h1 className="title page-head__title" ref={headingRef} tabIndex={-1}>
                {t('nav.life')}
              </h1>
            }
            lead={t('life.heading')}
          />

          <LifeTabs />
          <AgeRangeFilter
            selected={query.slugs}
            onSelect={(range) => goTo(withChanges(query, { slugs: range ? [range] : [] }), false)}
          />

          <ListResults
            query={query}
            state={list.state}
            texts={texts}
            skeleton={<CaseStudyCardSkeleton />}
            renderItem={(exercise) => <ExerciseCard exercise={exercise} />}
            itemKey={(exercise) => exercise.id}
            hrefFor={list.hrefFor}
            goTo={goTo}
            retry={list.retry}
            columns={3}
          />
        </div>
      </main>
    </PageShell>
  )
}
