import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { type PracticeSession, type StarResult } from '../../api/types'
import { useI18n } from '../../i18n'
import { StarsCelebration } from '../stars/StarsCelebration'
import { formatDuration } from './activeTimer'
import { OutputPhoto } from './OutputPanel'

type CompletionDialogProps = {
  slug: string
  image: PracticeSession['caseStudy']['outputImage']
  seconds: number
  mistakes: number
  bestSeconds: number | null
  attempt: number
  /** The stars of the save that finished the attempt; null after a reload (no stars block then). */
  stars?: StarResult | null
  onAgain: () => void
}

export function CompletionDialog(props: CompletionDialogProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // The first button keeps focus, even with the stars block's link above it.
    dialog?.querySelector<HTMLElement>('.sim-cover__actions .btn')?.focus()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sim-dialog completion"
      aria-labelledby="completion-title"
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="completion-title" className="title">{t('done.title')}</h2>
      <p>{t('done.time', { time: formatDuration(props.seconds) })}</p>
      <p>{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</p>
      {props.attempt > 1 && props.bestSeconds !== null && <p>{t('done.best', { time: formatDuration(props.bestSeconds) })}</p>}
      {props.stars && <StarsCelebration stars={props.stars} />}
      <OutputPhoto image={props.image} />
      <div className="sim-cover__actions">
        <Link className="btn btn--pop" to="/practice">{t('done.back')}</Link>
        <button type="button" className="btn btn--ghost" onClick={props.onAgain}>{t('done.again')}</button>
      </div>
      <Link className="completion__case" to={`/case-studies/${props.slug}`}>{t('signin.backToCase')}</Link>
    </dialog>
  )
}
