import { useI18n } from '../../../i18n/useI18n'
import { type LabProgress, type LabSession, type StarResult, type WhatIfView } from '../../../shared'
import { DoneCover } from '../../play/DoneCover'
import { type CoverClose } from '../../play/PlayCover'
import { WhatIfPanel } from '../../play/WhatIfPanel'
import { Button, TextLink } from '../../ui'
import { type ViewRef } from './measure'
import { SafetyCallout } from '../SafetyCallout'

type LabCompletionProps = {
  session: LabSession
  progress: LabProgress
  stars: StarResult | null
  close: CoverClose
  boxRef: ViewRef
  onAgain: () => void
  onToExperiment: () => void
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

/** The web's LabCompletionDialog: time, mistakes, best, stars, the What ifs (4.3), "Now try it for real" and safety. */
export function LabCompletion({ session, progress, stars, close, boxRef, onAgain, onToExperiment, onWhatIf }: LabCompletionProps) {
  const { t } = useI18n()
  return (
    <DoneCover title={t('labDone.title')} progress={progress} stars={stars} close={close} boxRef={boxRef}>
      <WhatIfPanel whatIfs={session.learning.whatIfs} onStart={onWhatIf} />
      <Button label={t('labCta.again')} variant="secondary" onPress={onAgain} />
      <TextLink role="link" label={t('labDone.forReal')} onPress={onToExperiment} />
      <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
    </DoneCover>
  )
}
