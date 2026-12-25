import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { fetchCaseStudy } from '../../../../api/caseStudies'
import { CaseStudyDetailView } from '../../../../components/caseStudies/CaseStudyDetailView'
import { useLoad } from '../../../../components/data/useLoad'
import { ErrorState, Screen, ScreenHeader, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { CASE_STUDIES_PATH } from '../../../../navigation/paths'
import { fontFamily } from '../../../../theme/fonts'
import { tokens } from '../../../../theme/tokens'

// A case study (docs/specs/case-study-detail.md), read-only. Back goes to the list.

export default function CaseStudyScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`case:${slug}:${lang}`, (signal) => fetchCaseStudy(slug, lang, signal))
  return (
    <Screen header={<ScreenHeader title={load.kind === 'ready' ? load.data.name : ''} backHref={CASE_STUDIES_PATH} backLabel={t('detail.back')} />}>
      {load.kind === 'loading' ? <Spinner label={t('detail.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t('detail.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'detail.errorBody')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <CaseStudyDetailView caseStudy={load.data} /> : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
