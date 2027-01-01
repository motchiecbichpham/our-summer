import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type ExperimentSafetyNote } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Callout } from './Callout'

/** "Stay safe": the notes, led by "Ask an adult to help you." when needed; nothing when there is nothing to say. */
export function SafetyCallout({ notes, needsAdult }: { notes: ExperimentSafetyNote[]; needsAdult: boolean }) {
  const { t } = useI18n()
  if (notes.length === 0 && !needsAdult) return null
  const lines = [...(needsAdult ? [{ key: 'adult', text: t('experiment.askAdult') }] : []), ...notes.map((n) => ({ key: String(n.position), text: n.text }))]
  return (
    <Callout tone="sun" icon="safety" title={t('experiment.safety')}>
      <View role="list" style={styles.list}>
        {lines.map((line) => (
          <Text key={line.key} role="listitem" style={[styles.line, line.key === 'adult' ? styles.adult : null]}>
            • {line.text}
          </Text>
        ))}
      </View>
    </Callout>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[1] },
  line: { ...text.body, color: tokens.color.ink },
  adult: { fontFamily: fontFamily.strong },
})
