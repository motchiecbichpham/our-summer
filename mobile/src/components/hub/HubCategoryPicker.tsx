import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type HubCategory } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

type Props = { categories: HubCategory[]; category: string | null; onSelect: (slug: string | null) => void }

/** "All categories" and one chip per category, each with its count (the web's category select). */
export function HubCategoryPicker({ categories, category, onSelect }: Props) {
  const { t } = useI18n()
  const options = [
    { slug: null, label: `${t('hub.allCategories')} (${categories.flatMap((c) => c.devices).length})` },
    ...categories.map((c) => ({ slug: c.slug, label: `${c.name} (${c.devices.length})` })),
  ]
  return (
    <View role="group" accessibilityLabel={t('hub.category')} style={styles.chips}>
      {options.map((o) => (
        <Pressable
          key={o.slug ?? 'all'}
          role="button"
          accessibilityLabel={o.label}
          accessibilityState={{ selected: o.slug === category }}
          onPress={() => onSelect(o.slug)}
          style={[styles.chip, o.slug === category ? styles.chipOn : null]}
        >
          <Text style={styles.text}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  chipOn: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.ink },
})
