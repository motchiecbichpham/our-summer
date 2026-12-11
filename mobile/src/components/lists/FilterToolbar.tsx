import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type AgeGroup, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { MAX_QUERY_LENGTH, hasFilters, type FilterGroup, type FilteredListApi, type ListFilters } from './useFilteredList'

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

const FILTER_ICON_SIZE = 22

/** How many things narrow the list: the search counts as one, each chosen chip as one. */
export const activeCount = (filters: ListFilters): number =>
  (filters.q !== '' ? 1 : 0) + filters.ages.length + filters.difficulties.length + filters.options.length

type Api = FilteredListApi<unknown, { slug: string; name: string }>

/**
 * A filter icon button (its name "Filters", with a badge counting the active search and filters) that folds open the search (after a pause in
 * typing) and the Age group, Difficulty and list-specific filters, as toggle chips. Collapsed by default so the list
 * starts near the top of the screen.
 */
export function FilterToolbar({ api, labels }: { api: Api; labels: FilterToolbarLabels }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const count = activeCount(api.filters)
  const toggleLabel = count > 0 ? t('filters.withCount', { label: t('filters.label'), n: count }) : t('filters.label')
  return (
    <View style={styles.box}>
      <Pressable
        role="button"
        accessibilityLabel={toggleLabel}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={[styles.iconButton, open || count > 0 ? styles.iconButtonOn : null]}
      >
        <Ionicons testID="filters-icon" name={open ? 'options' : 'options-outline'} size={FILTER_ICON_SIZE} color={tokens.color.ink} />
        {count > 0 ? (
          <View style={styles.badge}>
            <Text testID="filters-count" style={styles.badgeText}>
              {count}
            </Text>
          </View>
        ) : null}
      </Pressable>
      {open ? <FilterPanel api={api} labels={labels} onDone={() => setOpen(false)} /> : null}
    </View>
  )
}

function FilterPanel({ api, labels, onDone }: { api: Api; labels: FilterToolbarLabels; onDone: () => void }) {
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
      <View style={styles.actions}>
        {hasFilters({ ...api.filters, q: '' }) ? <Button label={t('filters.clearAll')} variant="ghost" onPress={api.clearFilters} /> : null}
        <Button label={t('filters.done')} onPress={onDone} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3] },
  iconButton: {
    alignSelf: 'flex-end',
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.default,
    borderWidth: 1.5,
    borderColor: tokens.color.ink,
    backgroundColor: tokens.color.raised,
  },
  iconButtonOn: { backgroundColor: tokens.color.green },
  badge: {
    position: 'absolute',
    top: -tokens.space[1],
    right: -tokens.space[1],
    minWidth: tokens.space[4],
    paddingHorizontal: tokens.space[1],
    alignItems: 'center',
    borderRadius: tokens.radius.default,
    backgroundColor: tokens.color.ink,
  },
  badgeText: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.raised },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: tokens.space[2] },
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
