import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { STAR_VALUES, type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Card, Icon, StarAmount } from '../ui'

const ROWS: [number, MessageKey, Record<string, number>?][] = [
  [STAR_VALUES.firstExperiment, 'achievements.rule.lab'],
  [STAR_VALUES.firstCase, 'achievements.rule.case'],
  [STAR_VALUES.clean, 'achievements.rule.clean'],
  [STAR_VALUES.faster, 'achievements.rule.faster', { pct: Math.round((1 - STAR_VALUES.fasterShare) * 100), n: STAR_VALUES.fasterTimes }],
]

/** How to earn stars: the numbers are the shared values the server awards (the web's StarRulesCard). */
export function StarRulesCard() {
  const { t } = useI18n()
  return (
    <>
      <Card title={t('achievements.rulesTitle')}>
        {ROWS.map(([stars, key, params]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.text}>{t(key, params)}</Text>
            <StarAmount label={t('stars.plus', { n: stars })} />
          </View>
        ))}
      </Card>
      <Card tint="green-soft" style={styles.note}>
        <Icon name="heart" color={tokens.color['green-ink']} />
        <Text style={styles.text}>{t('achievements.rule.hints')}</Text>
      </Card>
    </>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: tokens.space[3], alignItems: 'center', justifyContent: 'space-between' },
  text: { ...text.strong, flex: 1 },
  note: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
})
