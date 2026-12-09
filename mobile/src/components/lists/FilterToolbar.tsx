import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type AgeGroup, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { MAX_QUERY_LENGTH, hasFilters, type FilterGroup, type FilteredListApi } from './useFilteredList'

const AGES: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
const DIFFICULTIES: readonly number[] = [1, 2, 3]

type ChipGroup = { group: FilterGroup; label: string; options: { value: string | number; label: string }[]; selected: (string | number)[] }

/** What differs between lists: the search field's texts, and the label and options of the list's own group. */
export type FilterToolbarLabels = { searchLabel: MessageKey; searchPlaceholder: MessageKey; optionsLabel: MessageKey }

const groupsFor = (api: FilteredListApi<unknown, { slug: string; name: string }>, labels: FilterToolbarLabels, t: (key: MessageKey) => string): ChipGroup[] => {
  const { filters, options } = api
  const groups: ChipGroup[] = [
    { group: 'ages', label: t('filters.age'), options: AGES.map((a) => ({ value: a, label: t(`ageGroup.${a}` as MessageKey) })), selected: filters.ages },
    {
      group: 'difficulties',
      label: t('filters.difficulty'),
      options: DIFFICULTIES.map((d) => ({ value: d, label: t(`difficulty.${d}` as MessageKey) })),
      selected: filters.difficulties,
    },
  ]
  if (options && options.length > 0) {
    groups.push({ group: 'options', label: t(labels.optionsLabel), options: options.map((o) => ({ value: o.slug, label: o.name })), selected: filters.options })
  }
  return groups
}

/** Search (after a pause in typing) and the Age group, Difficulty and list-specific filters, as toggle chips. */
export function FilterToolbar({ api, labels }: { api: FilteredListApi<unknown, { slug: string; name: string }>; labels: FilterToolbarLabels }) {
  const { t } = useI18n()
  return (
    <View style={styles.box}>
      <TextInput
        accessibilityLabel={t(labels.searchLabel)}
        placeholder={t(labels.searchPlaceholder)}
        placeholderTextColor={tokens.color.muted}
        value={api.searchText}
        onChangeText={api.setSearchText}
        maxLength={MAX_QUERY_LENGTH}
        returnKeyType="search"
        style={styles.search}
      />
      {groupsFor(api, labels, t).map(({ group, label, options, selected }) => (
        <View key={group} role="group" accessibilityLabel={label} style={styles.group}>
          <Text style={styles.groupLabel}>{label}</Text>
          <View style={styles.chips}>
            {options.map((o) => {
              const on = selected.includes(o.value)
              return (
                <Pressable
                  key={o.value}
                  role="button"
                  accessibilityLabel={o.label}
                  accessibilityState={{ selected: on }}
                  onPress={() => api.toggle(group, o.value)}
                  style={[styles.chip, on ? styles.chipOn : null]}
                >
                  <Text style={styles.chipText}>{o.label}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      ))}
      {hasFilters({ ...api.filters, q: '' }) ? <Button label={t('filters.clearAll')} variant="ghost" onPress={api.clearFilters} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3] },
  search: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.default,
    borderWidth: 1.5,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
    fontFamily: fontFamily.regular,
    fontSize: tokens.font.md,
    color: tokens.color.ink,
  },
  group: { gap: tokens.space[1] },
  groupLabel: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.muted },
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
  chipText: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.ink },
})
