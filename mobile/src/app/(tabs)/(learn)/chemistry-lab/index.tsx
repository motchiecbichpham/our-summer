import { StyleSheet, Text } from 'react-native'

import { ExperimentCard } from '../../../../components/lab/ExperimentCard'
import { useExperimentList } from '../../../../components/lab/useExperimentList'
import { FilteredListBody, type FilteredListTexts } from '../../../../components/lists/FilteredListBody'
import { FilterToolbar, type FilterToolbarLabels } from '../../../../components/lists/FilterToolbar'
import { Screen } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// The Chemistry Lab list (docs/specs/chemistry-lab-list.md): search, the Age group, Difficulty and Material filters,
// an experiment per card, 12 a page with "Show more". The web keeps these in the URL; the app keeps them in the screen.

const TOOLBAR_LABELS: FilterToolbarLabels = { searchLabel: 'lab.searchLabel', searchPlaceholder: 'lab.searchPlaceholder', optionsLabel: 'filters.material' }
const TEXTS: FilteredListTexts = {
  loading: 'lab.loading',
  error: 'lab.errorBody',
  empty: 'lab.empty',
  noMatches: 'lab.noMatches',
  countOne: 'lab.count_one',
  countOther: 'lab.count_other',
}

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
      <FilteredListBody api={api} texts={TEXTS} renderItem={(experiment) => <ExperimentCard key={experiment.id} experiment={experiment} />} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
