import { StyleSheet, Text } from 'react-native'

import { ExperimentCard } from '../../../../components/lab/ExperimentCard'
import { useExperimentList, type ExperimentListApi } from '../../../../components/lab/useExperimentList'
import { FilterToolbar, type FilterToolbarLabels } from '../../../../components/lists/FilterToolbar'
import { hasFilters } from '../../../../components/lists/useFilteredList'
import { Button, EmptyState, ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// The Chemistry Lab list (docs/specs/chemistry-lab-list.md): search, the Age group, Difficulty and Material filters,
// an experiment per card, 12 a page with "Show more". The web keeps these in the URL; the app keeps them in the screen.

const TOOLBAR_LABELS: FilterToolbarLabels = { searchLabel: 'lab.searchLabel', searchPlaceholder: 'lab.searchPlaceholder', optionsLabel: 'filters.material' }

export default function ChemistryLabListScreen() {
  const { t, lang } = useI18n()
  const api = useExperimentList(lang)
  return (
    <Screen>
      <Text role="heading" style={styles.title}>
        {t('nav.lab')}
      </Text>
      <Text style={styles.lead}>{t('lab.heading')}</Text>
      <FilterToolbar api={api} labels={TOOLBAR_LABELS} />
      <Body api={api} />
    </Screen>
  )
}

function Body({ api }: { api: ExperimentListApi }) {
  const { t, lang } = useI18n()
  const { state, filters, loadMore, reload } = api
  if (state.kind === 'loading') return <Spinner label={t('lab.loading')} />
  if (state.kind === 'error') {
    return <ErrorState message={t(state.offline ? 'mobile.offline' : 'lab.errorBody')} onRetry={reload} />
  }
  if (state.total === 0) {
    return hasFilters(filters) ? (
      <EmptyState title={t('lab.noMatches')} action={{ label: t('cases.clearSearchAndFilters'), onPress: api.clearAll }} />
    ) : (
      <EmptyState title={t('lab.empty')} />
    )
  }

  const plural = new Intl.PluralRules(lang).select(state.total) === 'one' ? 'lab.count_one' : 'lab.count_other'
  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.count}>
        {t(plural, { count: state.total })}
      </Text>
      {state.items.map((experiment) => (
        <ExperimentCard key={experiment.id} experiment={experiment} />
      ))}
      {state.moreFailed ? (
        <ErrorState message={t('lab.errorBody')} onRetry={loadMore} retryLabel={t('mobile.loadMore')} />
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
