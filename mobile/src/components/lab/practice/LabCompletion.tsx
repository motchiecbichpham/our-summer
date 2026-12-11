import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration, type LabProgress, type LabSession, type StarResult, type WhatIfView } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { StarsLine } from '../../aiBasics/play/AiCompletion'
import { WhatIfPanel } from '../../aiBasics/play/WhatIfPanel'
import { Button, Card } from '../../ui'
import { SafetyCallout } from '../SafetyCallout'

type LabCompletionProps = {
  session: LabSession
  progress: LabProgress
  /** The stars of the save that finished the attempt; null after a reload (no stars line then). */
  stars: StarResult | null
  onBack: () => void
  onAgain: () => void
  onToExperiment: () => void
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

/** The web's LabCompletionDialog: time, mistakes, best, stars, the What ifs (4.3), "Now try it for real" and safety. */
export function LabCompletion({ session, progress, stars, onBack, onAgain, onToExperiment, onWhatIf }: LabCompletionProps) {
  const { t } = useI18n()
  return (
    <Card>
      <Text role="heading" style={styles.title}>
        {t('labDone.title')}
      </Text>
      <Text style={styles.text}>{t('labDone.time', { time: formatDuration(progress.activeSeconds) })}</Text>
      <Text style={styles.text}>{progress.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: progress.mistakes })}</Text>
      {progress.attempt > 1 && progress.bestSeconds !== null ? <Text style={styles.text}>{t('done.best', { time: formatDuration(progress.bestSeconds) })}</Text> : null}
      {stars ? <StarsLine stars={stars} /> : null}
      <WhatIfPanel whatIfs={session.learning.whatIfs} onStart={onWhatIf} />
      <Text style={styles.strong}>{t('labDone.forReal')}</Text>
      <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
      <Button label={t('done.back')} onPress={onBack} />
      <Button label={t('labCta.again')} variant="ghost" onPress={onAgain} />
      <Button label={t('signin.backToExperiment')} variant="ghost" onPress={onToExperiment} />
    </Card>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
