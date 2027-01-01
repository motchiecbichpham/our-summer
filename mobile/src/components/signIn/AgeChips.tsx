import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { AGE_GROUPS, ageButtonKeys, type AgeGroup } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { FilterChip } from '../ui'

export type AgeChipsProps = {
  value: AgeGroup | ''
  onChange: (ageGroup: AgeGroup) => void
  disabled: boolean
  /** The translated error. */
  error?: string
}

/** Create account's age range, as radio chips. */
export function AgeChips({ value, onChange, disabled, error }: AgeChipsProps) {
  const { t } = useI18n()
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t('signin.age')}</Text>
      <View style={styles.row} role="radiogroup">
        {AGE_GROUPS.map((ageGroup) => {
          const selected = value === ageGroup
          return (
            <FilterChip key={ageGroup} grow role="radio" label={t(ageButtonKeys[ageGroup])} selected={selected} disabled={disabled} onPress={() => onChange(ageGroup)} />
          )
        })}
      </View>
      {error ? (
        <Text testID="signin-ageGroup-error" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: tokens.space[2] },
  label: { ...text.smallStrong, color: tokens.color.body },
  row: { flexDirection: 'row', gap: tokens.space[2] },
  error: { ...text.small, color: tokens.color.danger },
})
