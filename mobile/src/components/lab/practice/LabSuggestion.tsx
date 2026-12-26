// The suggestion (docs/specs/mobile-lab-landscape.md, 4 "Messages and Pin"): a light bulb over the bench's bottom right
// corner, with a dot while there is something new. Its popup has Pin's last lines and "Help me", or with Pin off the
// last move's feedback or the hint.
import { useEffect, useState, type ComponentRef, type Ref } from 'react'
import { AccessibilityInfo, StyleSheet, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { tokens } from '../../../theme/tokens'
import { FeedbackLine } from '../../aiBasics/play/FeedbackLine'
import { CoachLines, lineText } from '../../coach/CoachLines'
import { type CoachNotice, type LabCoach } from '../../coach/useLabCoach'
import { Button, IconButton } from '../../ui'
import { LabPopup } from './LabPopup'

const DOT_SIZE = 12

/** What the bulb holds now, and whether the learner has opened it since it came. */
export function useSuggestion({ coach, feedback, screenReader }: { coach: LabCoach; feedback: CoachNotice | null; screenReader: boolean }) {
  const latest = coach.mode === 'on' ? coach.last : feedback
  const [seen, setSeen] = useState<typeof latest>(null)
  const isNew = latest !== null && latest !== seen

  // A dot says nothing to a screen reader: read the message out as it comes.
  useEffect(() => {
    if (!screenReader || !latest) return
    AccessibilityInfo.announceForAccessibility('id' in latest ? lineText(latest) : latest.text)
  }, [screenReader, latest])

  return { isNew, markSeen: () => setSeen(latest) }
}

type SuggestionButtonProps = { isNew: boolean; onPress: () => void; ref: Ref<ComponentRef<typeof View>> }

export function SuggestionButton({ isNew, onPress, ref }: SuggestionButtonProps) {
  const { t } = useI18n()
  return (
    <View>
      <IconButton ref={ref} icon="suggestion" accessibilityLabel={t('mobile.lab.suggestion')} onPress={onPress} style={styles.button} />
      {isNew ? <View testID="lab-suggestion-new" pointerEvents="none" style={styles.dot} /> : null}
    </View>
  )
}

type SuggestionPopupProps = {
  coach: LabCoach
  feedback: CoachNotice | null
  hint: string
  /** Absent while there is nothing to help with (the bench takes no moves). */
  onHelp: (() => void) | null
  onClose: () => void
}

export function SuggestionPopup({ coach, feedback, hint, onHelp, onClose }: SuggestionPopupProps) {
  const { t } = useI18n()
  const pinOn = coach.mode === 'on'
  return (
    <LabPopup title={t('mobile.lab.suggestion')} onClose={onClose}>
      {pinOn ? <CoachLines lines={coach.lines} /> : <FeedbackLine feedback={feedback} hint={hint} />}
      {pinOn && onHelp ? <Button label={t('coach.help')} variant="ghost" onPress={onHelp} /> : null}
    </LabPopup>
  )
}

const styles = StyleSheet.create({
  button: { borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.amber },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 2,
    borderColor: tokens.color.raised,
    backgroundColor: tokens.color.danger,
  },
})
