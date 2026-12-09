import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button } from '../ui'
import { AnswerText } from './AnswerText'
import { Callout } from './Callout'

/** "What happens and why", folded behind "Show the answer" so the lab keeps its surprise (docs/specs/experiment-detail.md). */
export function AnswerReveal({ phenomenon, startOpen }: { phenomenon: string; startOpen: boolean }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(startOpen)
  return (
    <Callout tone="insight" title={t('experiment.why')}>
      {open ? <AnswerText text={phenomenon} /> : <Text style={styles.guess}>{t('experiment.guess')}</Text>}
      <Button
        label={t(open ? 'experiment.hideAnswer' : 'experiment.showAnswer')}
        variant="ghost"
        onPress={() => setOpen(!open)}
        expanded={open}
      />
    </Callout>
  )
}

const styles = StyleSheet.create({
  guess: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
