import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { AnswerText } from './AnswerText'
import { Callout } from './Callout'

type AnswerRevealProps = {
  phenomenon: string
  startOpen: boolean
  /** The box's title and the line shown while the answer is hidden; an experiment's by default. */
  titleKey?: MessageKey
  guessKey?: MessageKey
}

/** "What happens and why", folded behind "Show the answer" so the lab keeps its surprise (docs/specs/experiment-detail.md). */
export function AnswerReveal({ phenomenon, startOpen, titleKey = 'experiment.why', guessKey = 'experiment.guess' }: AnswerRevealProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(startOpen)
  return (
    <Callout tone="green" icon="suggestion" title={t(titleKey)}>
      {open ? <AnswerText text={phenomenon} /> : <Text style={styles.guess}>{t(guessKey)}</Text>}
      <Button
        label={t(open ? 'experiment.hideAnswer' : 'experiment.showAnswer')}
        variant="secondary"
        onPress={() => setOpen(!open)}
        expanded={open}
      />
    </Callout>
  )
}

const styles = StyleSheet.create({
  guess: { ...text.body, color: tokens.color.ink },
})
