import { useEffect } from 'react'
import { fetchCourses } from '../api/lifeScience'
import { type LifeScienceCourseSummary } from '../api/types'
import { CaseStudyCardSkeleton } from '../components/caseStudies'
import { PageShell } from '../components/layout'
import { CourseCard, LIFE_PATH } from '../components/lifeScience'
import { ListResults, type ListResultsTexts } from '../components/lists/ListResults'
import { type FetchListPage, pastEndPage, usePagedList } from '../components/lists/usePagedList'
import { useI18n } from '../i18n'
import { createListQueryCodec } from '../lib/listQuery'

const texts: ListResultsTexts = {
  loading: 'life.loading',
  errorBody: 'life.errorBody',
  empty: 'life.empty',
  noMatches: 'life.noMatches',
}

// No search or filters in v1 (spec §2): only the page number is read from the URL.
const lifeQueryCodec = createListQueryCodec('course')

const fetchPage: FetchListPage<LifeScienceCourseSummary> = (query, lang, pageSize, signal) =>
  fetchCourses({ page: query.page, pageSize, lang, signal })

export function LifeSciencePage() {
  const { t, lang } = useI18n()
  const { scrollRef, headingRef, ...list } = usePagedList(LIFE_PATH, lifeQueryCodec, fetchPage)
  const lastPage = pastEndPage(list.state)
  const { goTo, query } = list

  useEffect(() => {
    if (lastPage !== null) goTo({ ...query, page: lastPage }, true)
  }, [lastPage, goTo, query])

  const count = list.state.status === 'loaded' ? list.state.data.total : null
  const plural = count === null ? null : new Intl.PluralRules(lang).select(count)

  return (
    <PageShell activeNavId="life">
      <main className="home-body" ref={scrollRef}>
        <div className="page-container">
          <header className="page-head">
            <h1 className="title page-head__title" ref={headingRef} tabIndex={-1}>
              {t('life.heading')}
            </h1>
          </header>
          <p className="case-toolbar__count" aria-live="polite">
            {plural !== null && t(plural === 'one' ? 'life.count_one' : 'life.count_other', { count: count ?? 0 })}
          </p>

          <ListResults
            query={list.query}
            state={list.state}
            texts={texts}
            skeleton={<CaseStudyCardSkeleton />}
            renderItem={(course) => <CourseCard course={course} />}
            itemKey={(course) => course.id}
            hrefFor={list.hrefFor}
            goTo={list.goTo}
            retry={list.retry}
          />
        </div>
      </main>
    </PageShell>
  )
}
