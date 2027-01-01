import { useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { fetchPractice } from '../../../api/practice'
import { useFocusedLoad } from '../../../components/data/useLoad'
import { ExperimentCard } from '../../../components/lab/ExperimentCard'
import { LabListPage } from '../../../components/lab/LabListPage'
import { CountedGrid } from '../../../components/lists/CountedGrid'
import { labCounts, startedLabs, type StartedLab } from '../../../components/practice/startedLabs'
import { EmptyState, ErrorState, FilterChip, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../../navigation/paths'
import { filterPractice, parsePracticeTab, practiceTabs, type MessageKey, type PracticeTab } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'

// The My labs tab (docs/specs/practice.md): the Chemistry Lab simulations the student has started, in the Chemistry
// Lab's own page and cards, under a filter (All, In progress, Finished) kept in `?status=`. One request, no pagination
// (at most 100 items). Shown again, it refreshes.

const TAB_LABELS: Record<PracticeTab, MessageKey> = {
  all: 'practiceList.tabAll',
  in_progress: 'practiceList.tabInProgress',
  finished: 'practiceList.tabFinished',
}

const EMPTY_TAB: Record<Exclude<PracticeTab, 'all'>, 'practiceList.emptyInProgress' | 'practiceList.emptyFinished'> = {
  in_progress: 'practiceList.emptyInProgress',
  finished: 'practiceList.emptyFinished',
}

export default function PracticeScreen() {
  const { t, lang } = useI18n()
  const { load, reload } = useFocusedLoad(`practice:${lang}`, (signal) => fetchPractice(lang, signal))

  return (
    <LabListPage title={t('mobile.tab.labs')} subtitle={t('practiceList.subtitle')}>
      {load.kind === 'loading' ? <Spinner label={t('practiceList.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'practiceList.errorTitle')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <PracticeBody labs={startedLabs(load.data.items)} /> : null}
    </LabListPage>
  )
}

function PracticeBody({ labs }: { labs: StartedLab[] }) {
  const { t } = useI18n()
  const router = useRouter()
  const params = useLocalSearchParams<{ status?: string }>()
  const tab = parsePracticeTab(params.status ?? null)
  const openLab = () => router.navigate(CHEMISTRY_LAB_PATH as Href)

  if (labs.length === 0) {
    return <EmptyState title={t('practiceList.emptyTitle')} body={t('mobile.labs.emptyBody')} action={{ label: t('practiceList.openLab'), onPress: openLab }} />
  }
  const counts = labCounts(labs)
  const shown = startedLabs(filterPractice(labs, tab))
  return (
    <>
      <View role="tablist" accessibilityLabel={t('practiceList.tabs')} style={styles.tabs}>
        {practiceTabs.map((key) => (
          <FilterChip
            key={key}
            role="tab"
            label={`${t(TAB_LABELS[key])} ${counts[key]}`}
            selected={key === tab}
            onPress={() => router.setParams({ status: key === 'all' ? undefined : key })}
          />
        ))}
      </View>
      {shown.length > 0 ? (
        <CountedGrid total={shown.length} countOne="lab.count_one" countOther="lab.count_other" columns={2}>
          {shown.map(({ experiment, status }) => (
            <ExperimentCard key={experiment.id} experiment={experiment} status={status} />
          ))}
        </CountedGrid>
      ) : (
        <Text style={styles.lead}>{tab === 'all' ? null : t(EMPTY_TAB[tab])}</Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  lead: { ...text.body, textAlign: 'center' },
})
