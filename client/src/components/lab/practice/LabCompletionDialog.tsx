import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { type LabSession } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { experimentPath } from '../../../lib/safeNext'
import { formatDuration } from '../../simulation/activeTimer'
import { SafetyCallout } from '../detail/SafetyCallout'

type LabCompletionDialogProps = {
  session: LabSession
  seconds: number
  mistakes: number
  bestSeconds: number | null
  attempt: number
  onAgain: () => void
}

export function LabCompletionDialog(props: LabCompletionDialogProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  const { experiment, safety } = props.session
  return (
    <dialog ref={ref} className="sim-dialog completion lab-completion" aria-labelledby="lab-done-title" onCancel={(e) => e.preventDefault()}>
      <h2 id="lab-done-title" className="title">{t('labDone.title')}</h2>
      <p>{t('labDone.time', { time: formatDuration(props.seconds) })}</p>
      <p>{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</p>
      {props.attempt > 1 && props.bestSeconds !== null && <p>{t('done.best', { time: formatDuration(props.bestSeconds) })}</p>}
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
