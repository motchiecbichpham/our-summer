import { StyleSheet, Text } from 'react-native'

import { CaseStudyCard } from '../../../../components/caseStudies/CaseStudyCard'
import { useCaseStudyList } from '../../../../components/caseStudies/useCaseStudyList'
import { FilteredListBody, type FilteredListTexts } from '../../../../components/lists/FilteredListBody'
import { FilterToolbar, type FilterToolbarLabels } from '../../../../components/lists/FilterToolbar'
import { Screen } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// The case study list (docs/specs/case-study-list.md, case-study-search-filters.md): search, the Age group,
// Difficulty and Device filters, a case per card, 12 a page with "Show more". The web keeps these in the URL; the app
// keeps them in the screen.

const TOOLBAR_LABELS: FilterToolbarLabels = { searchLabel: 'cases.searchLabel', searchPlaceholder: 'cases.searchPlaceholder', optionsLabel: 'filters.device' }
const TEXTS: FilteredListTexts = {
  loading: 'cases.loading',
  error: 'cases.errorBody',
  empty: 'cases.empty',
  noMatches: 'cases.noMatches',
  countOne: 'cases.count_one',
  countOther: 'cases.count_other',
}

export default function CaseStudyListScreen() {
  const { t, lang } = useI18n()
  const api = useCaseStudyList(lang)
  return (
    <Screen>
      <Text role="heading" style={styles.title}>
        {t('nav.cases')}
      </Text>
      <Text style={styles.lead}>{t('cases.heading')}</Text>
      <FilterToolbar api={api} labels={TOOLBAR_LABELS} />
      <FilteredListBody api={api} texts={TEXTS} renderItem={(caseStudy) => <CaseStudyCard key={caseStudy.id} caseStudy={caseStudy} />} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
