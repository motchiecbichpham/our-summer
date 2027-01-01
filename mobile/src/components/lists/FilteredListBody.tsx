import { type ReactNode } from 'react'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { Button, EmptyState, ErrorState, Spinner } from '../ui'
import { CountedGrid } from './CountedGrid'
import { hasFilters, type FilteredListApi } from './useFilteredList'

/** The list's own texts: the web's `<list>.loading`, `.errorBody`, `.empty`, `.noMatches` and `.count_one/_other` keys. */
export type FilteredListTexts = {
  loading: MessageKey
  error: MessageKey
  empty: MessageKey
  noMatches: MessageKey
  countOne: MessageKey
  countOther: MessageKey
}

type Props<T, O> = {
  api: FilteredListApi<T, O>
  texts: FilteredListTexts
  /** Cards side by side (default 1). */
  columns?: number
  renderItem: (item: T) => ReactNode
}

/**
 * What a searchable, paged list shows below its toolbar: the spinner, the error with retry (or the offline message),
 * the real empty state or "no matches" with a clear button, then the count, the items and "Show more".
 */
export function FilteredListBody<T, O>({ api, texts, columns = 1, renderItem }: Props<T, O>) {
  const { t } = useI18n()
  const { state, filters, loadMore, reload } = api
  if (state.kind === 'loading') return <Spinner label={t(texts.loading)} />
  if (state.kind === 'error') return <ErrorState message={t(state.offline ? 'mobile.offline' : texts.error)} onRetry={reload} />
  if (state.total === 0) {
    return hasFilters(filters) ? (
      <EmptyState title={t(texts.noMatches)} action={{ label: t('cases.clearSearchAndFilters'), onPress: api.clearAll }} />
    ) : (
      <EmptyState title={t(texts.empty)} />
    )
  }

  return (
    <>
      <CountedGrid total={state.total} countOne={texts.countOne} countOther={texts.countOther} columns={columns}>
        {state.items.map(renderItem)}
      </CountedGrid>
      {state.moreFailed ? (
        <ErrorState message={t(texts.error)} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
      ) : state.hasMore ? (
        <Button label={t('mobile.loadMore')} variant="secondary" onPress={loadMore} disabled={state.loadingMore} />
      ) : null}
    </>
  )
}
