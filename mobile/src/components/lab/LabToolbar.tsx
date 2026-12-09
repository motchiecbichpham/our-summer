import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type AgeGroup, type MaterialOption, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { hasFilters, type ExperimentListApi, type LabFilterGroup } from './useExperimentList'

/** The web's search delay (`SEARCH_DELAY_MS` in client/src/components/lists/ListToolbar.tsx). */
const SEARCH_DELAY_MS = 300
const MAX_QUERY_LENGTH = 100
const AGES: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']
const DIFFICULTIES: readonly number[] = [1, 2, 3]

type ChipGroup = { group: LabFilterGroup; label: string; options: { value: string | number; label: string }[]; selected: (string | number)[] }

const groupsFor = (api: ExperimentListApi, t: (key: MessageKey) => string): ChipGroup[] => {
  const { filters, materials } = api
  const groups: ChipGroup[] = [
    { group: 'ages', label: t('filters.age'), options: AGES.map((a) => ({ value: a, label: t(`ageGroup.${a}` as MessageKey) })), selected: filters.ages },
    {
      group: 'difficulties',
      label: t('filters.difficulty'),
      options: DIFFICULTIES.map((d) => ({ value: d, label: t(`difficulty.${d}` as MessageKey) })),
      selected: filters.difficulties,
    },
  ]
  if (materials && materials.length > 0) {
    groups.push({ group: 'materials', label: t('filters.material'), options: materials.map((m: MaterialOption) => ({ value: m.slug, label: m.name })), selected: filters.materials })
  }
  return groups
}

/** Search (after a pause in typing) and the Age group, Difficulty and Material filters, as toggle chips. */
export function LabToolbar({ api }: { api: ExperimentListApi }) {
  const { t } = useI18n()
  const [text, setText] = useState(api.filters.q)
  const { setQuery } = api

  useEffect(() => {
    const id = setTimeout(() => setQuery(text.trim().slice(0, MAX_QUERY_LENGTH)), SEARCH_DELAY_MS)
    return () => clearTimeout(id)
  }, [text, setQuery])

  return (
    <View style={styles.box}>
      <TextInput
        accessibilityLabel={t('lab.searchLabel')}
        placeholder={t('lab.searchPlaceholder')}
        placeholderTextColor={tokens.color.muted}
        value={text}
        onChangeText={setText}
        maxLength={MAX_QUERY_LENGTH}
        returnKeyType="search"
        style={styles.search}
      />
      {groupsFor(api, t).map(({ group, label, options, selected }) => (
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
