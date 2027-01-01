import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'
import { type MessageKey, useI18n } from '../../i18n'
import { emptyQuery, hasSearchOrFilters, type ListQuery } from '../../lib/listQuery'
import { Button, Callout, Pagination } from '../ui'
import { LIST_PAGE_SIZE, type ListLoadState } from './usePagedList'

const SKELETON_COUNT = 6

export type ListResultsTexts = {
  loading: MessageKey
  errorBody: MessageKey
  empty: MessageKey
  noMatches: MessageKey
}

type ListResultsProps<T> = {
  query: ListQuery
  state: ListLoadState<T>
  texts: ListResultsTexts
  skeleton: ReactNode
  renderItem: (item: T) => ReactNode
  itemKey: (item: T) => string | number
  hrefFor: (page: number) => string
  goTo: (next: ListQuery, replace: boolean) => void
  retry: () => void
  /** Cards per row on a wide screen. */
  columns?: 2 | 3 | 4
}

export function ListResults<T>({
  query,
  state,
  texts,
  skeleton,
  renderItem,
  itemKey,
  hrefFor,
  goTo,
  retry,
  columns = 3,
}: ListResultsProps<T>) {
  const grid = columns === 3 ? 'case-grid' : `case-grid case-grid--${columns}`
  const { t } = useI18n()
  const shownData =
    state.status === 'loaded' ? state.data : state.status === 'loading' ? state.previous : null

  return (
    <>
      {state.status === 'loading' && (
        <p className="visually-hidden" role="status">
          {t(texts.loading)}
        </p>
      )}

      {state.status === 'loading' && !state.previous && (
        <div className={grid} aria-busy="true">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <Fragment key={i}>{skeleton}</Fragment>
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div className="page-state">
          <Callout tone="warn" title={t('cases.errorTitle')}>
            <p>{t(texts.errorBody)}</p>
            <Button variant="ghost" className="page-state__retry" onClick={retry}>
              {t('cases.retry')}
            </Button>
          </Callout>
        </div>
      )}

      {state.status === 'loaded' &&
        state.data.total === 0 &&
        (hasSearchOrFilters(query) ? (
          <div className="page-state page-state--message">
            <p>{t(texts.noMatches)}</p>
            <Button variant="ghost" className="page-state__retry" onClick={() => goTo(emptyQuery, false)}>
              {t('cases.clearSearchAndFilters')}
            </Button>
          </div>
        ) : (
          <p className="page-state page-state--message">{t(texts.empty)}</p>
        ))}

      {state.status === 'loaded' && state.data.total > 0 && state.data.items.length === 0 && (
        <p className="page-state page-state--message">
          {t('cases.pastEnd')} <Link to={hrefFor(1)}>{t('cases.goToFirst')}</Link>
        </p>
      )}

      {shownData && shownData.items.length > 0 && (
        <ul
          className={`${grid} ${state.status === 'loading' ? 'is-stale' : ''}`.trim()}
          aria-busy={state.status === 'loading'}
        >
          {shownData.items.map((item) => (
            <li key={itemKey(item)}>{renderItem(item)}</li>
          ))}
        </ul>
      )}

      {shownData && shownData.items.length > 0 && (
        <Pagination
          page={shownData.page}
          totalPages={shownData.totalPages}
          total={shownData.total}
          pageSize={LIST_PAGE_SIZE}
          hrefFor={hrefFor}
        />
      )}
    </>
  )
}
