import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { type PracticeSession } from '../../api/types'
import { useI18n } from '../../i18n'
import { formatDuration } from './activeTimer'
import { OutputPhoto } from './OutputPanel'

type CompletionDialogProps = {
  slug: string
  image: PracticeSession['caseStudy']['outputImage']
  seconds: number
  mistakes: number
  /** The best time before this attempt, shown when it isn't the first attempt */
  bestSeconds: number | null
  attempt: number
  onAgain: () => void
}

/** "Mission complete!", with the time, the mistakes, the best time and the photo. */
export function CompletionDialog(props: CompletionDialogProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sim-dialog completion"
      aria-labelledby="completion-title"
      // The mission is over: Esc doesn't hide the dialog over the finished board.
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="completion-title" className="title">{t('done.title')}</h2>
      <p>{t('done.time', { time: formatDuration(props.seconds) })}</p>
      <p>{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</p>
      {props.attempt > 1 && props.bestSeconds !== null && <p>{t('done.best', { time: formatDuration(props.bestSeconds) })}</p>}
      <OutputPhoto image={props.image} />
      <div className="sim-cover__actions">
        <Link className="btn btn--pop" to="/practice">{t('done.back')}</Link>
        <button type="button" className="btn btn--ghost" onClick={props.onAgain}>{t('done.again')}</button>
      </div>
      <Link className="completion__case" to={`/case-studies/${props.slug}`}>{t('signin.backToCase')}</Link>
    </dialog>
  )
}
