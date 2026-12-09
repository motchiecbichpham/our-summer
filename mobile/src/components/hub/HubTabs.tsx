import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { HUB_TABS, type HubTab } from './useHubList'

const TAB_LABELS: Record<HubTab, MessageKey> = { iot: 'hub.tabIot', lab: 'hub.tabLab' }

/** The Device Hub's shelves as tabs (IoT components, Chemistry lab materials). */
export function HubTabs({ tab, onSelect }: { tab: HubTab; onSelect: (tab: HubTab) => void }) {
  const { t } = useI18n()
  return (
    <View role="tablist" accessibilityLabel={t('hub.tabs')} style={styles.row}>
      {HUB_TABS.map((key) => {
        const on = key === tab
        return (
          <Pressable
            key={key}
            role="tab"
            accessibilityLabel={t(TAB_LABELS[key])}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(key)}
            style={[styles.tab, on ? styles.tabOn : null]}
          >
            <Text style={styles.text}>{t(TAB_LABELS[key])}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  tab: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  tabOn: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  text: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
})
