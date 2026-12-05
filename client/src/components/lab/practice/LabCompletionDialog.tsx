import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { type LabSession, type StarResult, type WhatIfView } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { experimentPath } from '../../../lib/paths'
import { formatDuration } from '../../simulation/activeTimer'
import { StarsCelebration } from '../../stars/StarsCelebration'
import { SafetyCallout } from '../detail/SafetyCallout'
import { WhatIfPanel } from '../learning/WhatIfPanel'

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
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // The first button keeps focus, even with the stars block's link above it.
    dialog?.querySelector<HTMLElement>('.sim-cover__actions .btn')?.focus()
  }, [])
  const { experiment, safety } = props.session
  return (
    <dialog ref={ref} className="sim-dialog completion lab-completion" aria-labelledby="lab-done-title" onCancel={(e) => e.preventDefault()}>
      <h2 id="lab-done-title" className="title">{t('labDone.title')}</h2>
      <p>{t('labDone.time', { time: formatDuration(props.seconds) })}</p>
      <p>{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</p>
      {props.attempt > 1 && props.bestSeconds !== null && <p>{t('done.best', { time: formatDuration(props.bestSeconds) })}</p>}
      {props.stars && <StarsCelebration stars={props.stars} />}
      <WhatIfPanel whatIfs={props.session.learning.whatIfs} onStart={props.onWhatIf} />
      <p className="lab-completion__real">{t('labDone.forReal')}</p>
      <SafetyCallout notes={safety} needsAdult={experiment.needsAdult} />
      <div className="sim-cover__actions">
        <Link className="btn btn--pop" to="/practice">{t('done.back')}</Link>
        <button type="button" className="btn btn--ghost" onClick={props.onAgain}>{t('labCta.again')}</button>
      </div>
      <Link className="completion__case" to={experimentPath(experiment.slug)}>{t('signin.backToExperiment')}</Link>
    </dialog>
  )
}
