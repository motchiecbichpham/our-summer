import { useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { fetchPractice } from '../../../api/practice'
import { useFocusedLoad } from '../../../components/data/useLoad'
import { PracticeCard } from '../../../components/practice/PracticeCard'
import { PracticeTabs } from '../../../components/practice/PracticeTabs'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../components/ui'
import { useI18n } from '../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../../navigation/paths'
import { filterPractice, parsePracticeTab, practiceItemKey, type PracticeList, type PracticeTab } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'

// The Practice tab (docs/specs/practice.md): everything the student has started, as a filter (All, In progress,
// Finished) over one column of cards. One request, no pagination (at most 100 items); the tab is kept in
// `?status=`. Shown again, it refreshes.

const EMPTY_TAB: Record<Exclude<PracticeTab, 'all'>, 'practiceList.emptyInProgress' | 'practiceList.emptyFinished'> = {
  in_progress: 'practiceList.emptyInProgress',
  finished: 'practiceList.emptyFinished',
}

export default function PracticeScreen() {
  const { t, lang } = useI18n()
  const { load, reload } = useFocusedLoad(`practice:${lang}`, (signal) => fetchPractice(lang, signal))

  return (
    <Screen header={<ScreenHeader title={t('nav.practice')} />}>
      {load.kind === 'loading' ? <Spinner label={t('practiceList.loading')} /> : null}
      {load.kind === 'error' || load.kind === 'notFound' ? (
        <ErrorState message={t(load.kind === 'error' && load.offline ? 'mobile.offline' : 'practiceList.errorTitle')} onRetry={reload} />
      ) : null}
      {load.kind === 'ready' ? <PracticeBody list={load.data} /> : null}
    </Screen>
  )
}

function PracticeBody({ list }: { list: PracticeList }) {
  const { t } = useI18n()
  const router = useRouter()
  const { status } = useLocalSearchParams<{ status?: string }>()
  const tab = parsePracticeTab(status ?? null)
  const openLab = () => router.navigate(CHEMISTRY_LAB_PATH as Href)

  if (list.counts.all === 0) {
    return <EmptyState title={t('practiceList.emptyTitle')} body={t('practiceList.emptyBody')} action={{ label: t('practiceList.openLab'), onPress: openLab }} />
  }
  const shown = filterPractice(list.items, tab)
  return (
    <>
      <PracticeTabs tab={tab} counts={list.counts} onSelect={(next) => router.setParams({ status: next === 'all' ? undefined : next })} />
      {shown.length > 0 ? (
        <View style={styles.items}>
          {shown.map((item) => (
            <PracticeCard key={practiceItemKey(item)} item={item} />
          ))}
        </View>
      ) : (
        <Text style={styles.lead}>{tab === 'all' ? null : t(EMPTY_TAB[tab])}</Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  items: { gap: tokens.space[3] },
})
