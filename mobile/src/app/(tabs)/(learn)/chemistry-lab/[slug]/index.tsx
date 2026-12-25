import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { ExperimentDetailView } from '../../../../../components/lab/ExperimentDetailView'
import { useExperiment, type ExperimentState } from '../../../../../components/lab/useExperiment'
import { ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../../../../navigation/paths'
import { fontFamily } from '../../../../../theme/fonts'
import { tokens } from '../../../../../theme/tokens'

// An experiment (docs/specs/experiment-detail.md). Back goes to the list. The practice button leads to
// /chemistry-lab/:slug/practice, the virtual lab (a later screen).

export default function ExperimentScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { state, reload } = useExperiment(slug, lang)
  return (
    <Screen header={<ScreenHeader title={state.kind === 'ready' ? state.experiment.name : ''} backHref={CHEMISTRY_LAB_PATH} backLabel={t('lab.backToList')} />}>
      <Body state={state} reload={reload} />
    </Screen>
  )
}

function Body({ state, reload }: { state: ExperimentState; reload: () => void }) {
  const { t } = useI18n()
  switch (state.kind) {
    case 'loading':
      return <Spinner label={t('experiment.loading')} />
    case 'notFound':
      return <Text style={styles.message}>{t('experiment.notFound')}</Text>
    case 'error':
      return <ErrorState message={t(state.offline ? 'mobile.offline' : 'experiment.errorBody')} onRetry={reload} />
    case 'ready':
      return <ExperimentDetailView experiment={state.experiment} />
  }
}

const styles = StyleSheet.create({
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
