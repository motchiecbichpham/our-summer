import { Link, useLocalSearchParams, type Href } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { fetchCaseStudy } from '../../../../api/caseStudies'
import { CaseStudyDetailView } from '../../../../components/caseStudies/CaseStudyDetailView'
import { useLoad } from '../../../../components/data/useLoad'
import { ErrorState, Screen, Spinner } from '../../../../components/ui'
import { useI18n } from '../../../../i18n/useI18n'
import { CASE_STUDIES_PATH } from '../../../../navigation/paths'
import { fontFamily } from '../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../theme/tokens'

// A case study (docs/specs/case-study-detail.md), read-only. Back goes to the list.

export default function CaseStudyScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`case:${slug}:${lang}`, (signal) => fetchCaseStudy(slug, lang, signal))
  const back = t('detail.back')
  return (
    <Screen>
      <Link href={CASE_STUDIES_PATH as Href} role="link" accessibilityLabel={back} style={styles.back}>
        {back}
      </Link>
      {load.kind === 'loading' ? <Spinner label={t('detail.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t('detail.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'detail.errorBody')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <CaseStudyDetailView caseStudy={load.data} /> : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
