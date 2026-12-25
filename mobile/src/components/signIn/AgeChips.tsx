import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { AGE_GROUPS, ageButtonKeys, type AgeGroup } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'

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
            <Pressable
              key={ageGroup}
              role="radio"
              accessibilityState={{ checked: selected, disabled }}
              disabled={disabled}
              onPress={() => onChange(ageGroup)}
              style={[styles.chip, selected ? styles.chipOn : null]}
            >
              <Text style={styles.chipText}>{t(ageButtonKeys[ageGroup])}</Text>
            </Pressable>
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
  label: { fontFamily: fontFamily.bold, fontSize: tokens.font.xs, letterSpacing: 1, textTransform: 'uppercase', color: tokens.color.muted },
  row: { flexDirection: 'row', gap: tokens.space[2] },
  chip: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  chipOn: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  chipText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  error: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color.danger },
})
