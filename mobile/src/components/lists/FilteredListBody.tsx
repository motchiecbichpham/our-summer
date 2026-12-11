import { type ReactNode } from 'react'
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button, EmptyState, ErrorState, Spinner } from '../ui'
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

type Props<T, O> = { api: FilteredListApi<T, O>; texts: FilteredListTexts; renderItem: (item: T) => ReactNode }

/**
 * What a searchable, paged list shows below its toolbar: the spinner, the error with retry (or the offline message),
 * the real empty state or "no matches" with a clear button, then the count, the items and "Show more".
 */
export function FilteredListBody<T, O>({ api, texts, renderItem }: Props<T, O>) {
  const { t, lang } = useI18n()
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

  const count = new Intl.PluralRules(lang).select(state.total) === 'one' ? texts.countOne : texts.countOther
  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.count}>
        {t(count, { count: state.total })}
      </Text>
      {state.items.map(renderItem)}
      {state.moreFailed ? (
        <ErrorState message={t(texts.error)} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
      ) : state.hasMore ? (
        <Button label={t('mobile.loadMore')} variant="ghost" onPress={loadMore} disabled={state.loadingMore} />
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  count: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
