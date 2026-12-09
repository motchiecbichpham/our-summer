import { StyleSheet, Text, View } from 'react-native'

import { type ExperimentStep } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

const NUMBER_SIZE = 28

/** The steps in order, with numbered circles. */
export function StepList({ steps }: { steps: ExperimentStep[] }) {
  return (
    <View role="list" style={styles.list}>
      {steps.map((step, i) => (
        <View key={step.position} role="listitem" style={styles.step}>
          <View style={styles.number} aria-hidden>
            <Text style={styles.numberText}>{i + 1}</Text>
          </View>
          <Text testID="step-text" style={styles.text}>
            {step.text}
          </Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[3] },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.space[3] },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: NUMBER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  numberText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  text: { flex: 1, fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
