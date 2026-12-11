import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { STAR_VALUES, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Card } from '../ui'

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
    <Card eyebrow={t('achievements.rulesTitle')}>
      {ROWS.map(([stars, key, params]) => (
        <View key={key} style={styles.row}>
          <Text style={styles.stars}>★{stars}</Text>
          <Text style={styles.text}>{t(key, params)}</Text>
        </View>
      ))}
      <Text style={styles.note}>{t('achievements.rule.hints')}</Text>
    </Card>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: tokens.space[3], alignItems: 'baseline' },
  stars: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { flex: 1, fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  note: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
