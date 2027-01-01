import { Modal, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { type CoachStep } from './coachSteps'

export type CoachMarksProps = {
  steps: readonly CoachStep[]
  /** The step shown; the screen keeps it so it can ring the step's target. */
  index: number
  onIndexChange: (index: number) => void
  /** Skip, the back button or the last step's Let's go: all count as done. */
  onEnd: () => void
}

/**
 * A calm, skippable bubble over the screen. The screen under it can't be pressed while it shows (no accidental
 * taps), and the screen draws a ring around the current step's target.
 */
export function CoachMarks({ steps, index, onIndexChange, onEnd }: CoachMarksProps) {
  const { t } = useI18n()
  const step = steps[index]
  if (!step) return null
  const last = index === steps.length - 1

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onEnd}>
      <View style={[styles.overlay, step.bubble === 'top' ? styles.atTop : styles.atBottom]}>
        <View style={styles.bubble} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text role="heading" style={styles.title}>
              {t(step.titleKey)}
            </Text>
            <Text style={styles.count}>{t('tour.count', { n: index + 1, total: steps.length })}</Text>
          </View>
          <Text style={styles.body}>{t(step.bodyKey)}</Text>
          <View style={styles.actions}>
            <Button label={t('tour.skip')} variant="secondary" compact onPress={onEnd} />
            <View style={styles.spacer} />
            {index > 0 ? <Button label={t('tour.back')} variant="secondary" compact onPress={() => onIndexChange(index - 1)} /> : null}
            <Button compact label={t(last ? 'tour.done' : 'tour.next')} onPress={last ? onEnd : () => onIndexChange(index + 1)} />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, padding: tokens.space[4] },
  atTop: { justifyContent: 'flex-start', paddingTop: tokens.space[7] * 2 },
  atBottom: { justifyContent: 'flex-end', paddingBottom: tokens.space[7] * 2 },
  bubble: {
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.card,
    borderWidth: 3,
    borderColor: tokens.color.purple,
    backgroundColor: tokens.color.surface,
  },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: tokens.space[2] },
  title: { ...text.heading, flexShrink: 1 },
  count: { ...text.small, color: tokens.color.muted },
  body: { ...text.body, color: tokens.color.body },
  actions: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  spacer: { flex: 1 },
})
