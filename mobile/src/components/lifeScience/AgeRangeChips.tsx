import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { ageRangeLabel, EXERCISE_AGE_RANGES, type ExerciseAgeRange } from '../../shared'
import { tokens } from '../../theme/tokens'
import { FilterChip } from '../ui'

/** One age range of the exercises, or all of them (`null`). */
export function AgeRangeChips({ value, onChange }: { value: ExerciseAgeRange | null; onChange: (range: ExerciseAgeRange | null) => void }) {
  const { t } = useI18n()
  return (
    <View role="radiogroup" accessibilityLabel={t('exercise.age')} style={styles.row}>
      <FilterChip role="radio" label={t('exercise.allAges')} selected={value === null} onPress={() => onChange(null)} />
      {EXERCISE_AGE_RANGES.map((range) => (
        <FilterChip key={range} role="radio" label={ageRangeLabel(range, t)} selected={value === range} onPress={() => onChange(range)} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] } })
