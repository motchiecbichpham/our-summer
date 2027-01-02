import { Link } from 'react-router'
import { type LabSession, type StarResult, type WhatIfView } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { experimentPath, LAB_PATH } from '../../../lib/paths'
import { formatDuration } from '../../simulation/activeTimer'
import { DoneDialog } from '../../play/DoneDialog'
import { StarsCelebration } from '../../stars/StarsCelebration'
import { SafetyCallout } from '../detail/SafetyCallout'
import { WhatIfPanel } from '../learning/WhatIfPanel'
import { Pill } from '../../ui'

type LabCompletionDialogProps = {
  session: LabSession
  seconds: number
  mistakes: number
  bestSeconds: number | null
  attempt: number
  /** The stars of the save that finished the attempt; null after a reload (no stars block then). */
  stars?: StarResult | null
  onAgain: () => void
  /** Starts a What if (docs/specs/lab-learning-loop.md, 4.3). */
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

export function LabCompletionDialog(props: LabCompletionDialogProps) {
  const { t } = useI18n()
  const { experiment, safety } = props.session
  return (
    <DoneDialog title={t('labDone.title')}>
      <p className="done__facts">
        <Pill tone="blue">{t('labDone.time', { time: formatDuration(props.seconds) })}</Pill>
        <Pill tone="green">{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</Pill>
        {props.attempt > 1 && props.bestSeconds !== null && (
          <Pill tone="amber">{t('done.best', { time: formatDuration(props.bestSeconds) })}</Pill>
        )}
      </p>
      {props.stars && <StarsCelebration stars={props.stars} />}
      <WhatIfPanel whatIfs={props.session.learning.whatIfs} onStart={props.onWhatIf} />
      <p className="lab-completion__real">{t('labDone.forReal')}</p>
      <SafetyCallout notes={safety} needsAdult={experiment.needsAdult} />
      <div className="done__actions">
        <Link className="btn btn--pop btn--big" to={LAB_PATH}>{t('lab.backToList')}</Link>
        <button type="button" className="btn btn--ghost btn--big" onClick={props.onAgain}>{t('labCta.again')}</button>
      </div>
      <Link className="done__link" to={experimentPath(experiment.slug)}>{t('signin.backToExperiment')}</Link>
    </DoneDialog>
  )
}
