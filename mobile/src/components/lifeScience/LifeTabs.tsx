import { useRouter, type Href } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { LIFE_EXERCISES_PATH, LIFE_SCIENCE_PATH } from '../../navigation/paths'
import { tokens } from '../../theme/tokens'
import { FilterChip } from '../ui'

const TABS = [
  { id: 'courses', labelKey: 'life.tabCourses', path: LIFE_SCIENCE_PATH },
  { id: 'exercises', labelKey: 'life.tabExercises', path: LIFE_EXERCISES_PATH },
] as const

/** The two lists of the Life tab, as one choice of two (the `tab` role belongs to the app's tab bar). Switching replaces the screen, so Back never walks through the tabs. */
export function LifeTabs({ active }: { active: (typeof TABS)[number]['id'] }) {
  const { t } = useI18n()
  const router = useRouter()
  return (
    <View role="radiogroup" accessibilityLabel={t('life.sections')} style={styles.row}>
      {TABS.map(({ id, labelKey, path }) => (
        <FilterChip key={id} role="radio" grow label={t(labelKey)} selected={id === active} onPress={() => (id === active ? undefined : router.replace(path as Href))} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: tokens.space[2] } })
