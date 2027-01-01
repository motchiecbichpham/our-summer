import { type ComponentProps, type ReactElement } from 'react'
import { Tabs } from 'expo-router/js-tabs'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { TABS } from '../../navigation/tabs'
import { shadows } from '../../theme/shadows'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Icon } from '../ui'

const ICON_SIZE = 24
const TAB_HEIGHT = 58
/** A long label shrinks a little rather than being cut. */
const MIN_LABEL_SCALE = 0.75

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0]

/** The white bar with an icon per tab. Only the current tab, on yellow, shows its name; a screen reader reads them all. A screen hides it with `tabBarStyle: { display: 'none' }`. */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: TabBarProps): ReactElement | null {
  const current = state.routes[state.index]
  const style = StyleSheet.flatten(current ? descriptors[current.key]?.options.tabBarStyle : undefined) as { display?: string } | undefined
  if (style?.display === 'none') return null
  return (
    <View style={styles.corners}>
      <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom, tokens.space[2]) }]}>
        {state.routes.map((route, index) => {
          const tab = TABS.find((spec) => spec.route === route.name)
          const title = descriptors[route.key]?.options.title
          if (!tab || !title) return null
          const selected = index === state.index
          const press = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
            if (!selected && !event.defaultPrevented) navigateToTab(route.key)
          }
          const color = selected ? tokens.color.ink : tokens.color.muted
          return (
            <Pressable key={route.key} role="tab" accessibilityLabel={title} accessibilityState={{ selected }} onPress={press} style={[styles.tab, selected ? styles.selected : null]}>
              <Icon testID={`tab-icon-${tab.icon}`} name={tab.icon} size={ICON_SIZE} color={color} />
              {selected ? (
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_LABEL_SCALE} maxFontSizeMultiplier={1} style={styles.label}>
                  {title}
                </Text>
              ) : null}
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  // Behind the bar's rounded corners.
  corners: { backgroundColor: tokens.color.bg },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: tokens.space[2],
    borderTopLeftRadius: tokens.radius.sheet,
    borderTopRightRadius: tokens.radius.sheet,
    backgroundColor: tokens.color.surface,
    ...shadows.bar,
  },
  tab: { flex: 1, height: TAB_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 2, borderRadius: tokens.radius.button },
  // Wider, for its name.
  selected: { flex: 1.5, backgroundColor: tokens.color.sun },
  label: { ...text.tiny, color: tokens.color.ink },
})
