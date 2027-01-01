import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type AgeGroup, type MessageKey } from '../../shared'
import { tokens } from '../../theme/tokens'
import { FilterChip, TextField, TextLink, type IconName } from '../ui'
import { hasFilters, MAX_QUERY_LENGTH, type FilteredListApi, type FilterGroup } from './useFilteredList'

const AGES: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
const DIFFICULTIES: readonly number[] = [1, 2, 3]

type ChipGroup = { group: FilterGroup; icon: IconName; label: string; options: { value: string | number; label: string }[]; selected: (string | number)[] }

/** What differs between lists: the search field's texts, and the label and icon of the list's own group. */
export type FilterToolbarLabels = { searchLabel: MessageKey; searchPlaceholder: MessageKey; optionsLabel: MessageKey; optionsIcon: IconName }

type Api = FilteredListApi<unknown, { slug: string; name: string }>

const groupsFor = ({ filters, options }: Api, labels: FilterToolbarLabels, t: (key: MessageKey) => string): ChipGroup[] => [
  { group: 'ages', icon: 'age', label: t('filters.age'), options: AGES.map((a) => ({ value: a, label: t(`ageGroup.${a}` as MessageKey) })), selected: filters.ages },
  {
    group: 'difficulties',
    icon: 'difficulty',
    label: t('filters.difficulty'),
    options: DIFFICULTIES.map((d) => ({ value: d, label: t(`difficulty.${d}` as MessageKey) })),
    selected: filters.difficulties,
  },
  ...(options && options.length > 0
    ? [{ group: 'options' as const, icon: labels.optionsIcon, label: t(labels.optionsLabel), options: options.map((o) => ({ value: o.slug, label: o.name })), selected: filters.options }]
    : []),
]

/**
 * A list's search field (it asks after a pause in typing) and a chip per filter (Age group, Difficulty, the list's
 * own). A chip folds its options open under the row, one filter at a time, and counts the chosen ones.
 */
export function FilterToolbar({ api, labels }: { api: Api; labels: FilterToolbarLabels }) {
  const { t } = useI18n()
  const [open, setOpen] = useState<FilterGroup | null>(null)
  const groups = groupsFor(api, labels, t)
  const opened = groups.find(({ group }) => group === open)
  return (
    <View style={styles.box}>
      <TextField
        icon="search"
        label={t(labels.searchLabel)}
        showLabel={false}
        placeholder={t(labels.searchPlaceholder)}
        value={api.searchText}
        onChangeText={api.setSearchText}
        maxLength={MAX_QUERY_LENGTH}
        returnKeyType="search"
      />
      <View style={styles.chips}>
        {groups.map(({ group, icon, label, selected }) => (
          <FilterChip
            key={group}
            icon={icon}
            label={selected.length > 0 ? t('filters.withCount', { label, n: selected.length }) : label}
            selected={selected.length > 0}
            expanded={open === group}
            onPress={() => setOpen(open === group ? null : group)}
          />
        ))}
      </View>
      {opened ? (
        <View role="group" accessibilityLabel={opened.label} style={[styles.chips, styles.options]}>
          {opened.options.map((o) => (
            <FilterChip key={o.value} label={o.label} selected={opened.selected.includes(o.value)} onPress={() => api.toggle(opened.group, o.value)} />
          ))}
        </View>
      ) : null}
      {hasFilters({ ...api.filters, q: '' }) ? <TextLink label={t('filters.clearAll')} onPress={api.clearFilters} style={styles.clear} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  options: { padding: tokens.space[3], borderRadius: tokens.radius.card, backgroundColor: tokens.color['purple-soft'] },
  clear: { alignSelf: 'flex-start' },
})
