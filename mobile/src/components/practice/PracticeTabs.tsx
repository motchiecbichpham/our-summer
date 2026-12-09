import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { practiceTabs, type MessageKey, type PracticeList, type PracticeTab } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

const TAB_LABELS: Record<PracticeTab, MessageKey> = {
  all: 'practiceList.tabAll',
  in_progress: 'practiceList.tabInProgress',
  finished: 'practiceList.tabFinished',
}

const countOf = (counts: PracticeList['counts'], tab: PracticeTab) =>
  tab === 'all' ? counts.all : tab === 'in_progress' ? counts.inProgress : counts.finished

type PracticeTabsProps = { tab: PracticeTab; counts: PracticeList['counts']; onSelect: (tab: PracticeTab) => void }

/** All / In progress / Finished, each with its count (docs/specs/practice.md, "Tabs"). */
export function PracticeTabs({ tab, counts, onSelect }: PracticeTabsProps) {
  const { t } = useI18n()
  return (
    <View role="tablist" accessibilityLabel={t('practiceList.tabs')} style={styles.list}>
      {practiceTabs.map((key) => {
        const selected = key === tab
        const label = `${t(TAB_LABELS[key])} ${countOf(counts, key)}`
        return (
          <Pressable
            key={key}
            role="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(key)}
            style={[styles.tab, selected ? styles.selected : null]}
          >
            <Text style={styles.label}>{label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  tab: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
  },
  selected: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
