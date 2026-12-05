import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { type AiSession, type AiWhatIfView, type StarResult } from '../../api/types'
import { useI18n } from '../../i18n'
import { aiLessonPath } from '../../lib/paths'
import { WhatIfPanel } from '../lab/learning/WhatIfPanel'
import { formatDuration } from '../simulation/activeTimer'
import { StarsCelebration } from '../stars/StarsCelebration'

type AiCompletionDialogProps = {
  session: AiSession
  seconds: number
  mistakes: number
  bestSeconds: number | null
  attempt: number
  /** The stars of the save that finished the attempt; null after a reload (no stars block then). */
  stars: StarResult | null
  onAgain: () => void
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** The lesson is done: time, mistakes, stars, the What ifs, and where to go next. */
export function AiCompletionDialog(props: AiCompletionDialogProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    dialog?.querySelector<HTMLElement>('.sim-cover__actions .btn')?.focus()
  }, [])
  const { lesson } = props.session
  return (
    <dialog ref={ref} className="sim-dialog completion ai-completion" aria-labelledby="ai-done-title" onCancel={(e) => e.preventDefault()}>
      <h2 id="ai-done-title" className="title">
        {t('ai.done.title')}
      </h2>
      <p>{t('labDone.time', { time: formatDuration(props.seconds) })}</p>
      <p>{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</p>
      {props.attempt > 1 && props.bestSeconds !== null && <p>{t('done.best', { time: formatDuration(props.bestSeconds) })}</p>}
      {props.stars && <StarsCelebration stars={props.stars} />}
      <WhatIfPanel whatIfs={props.session.learning.whatIfs} onStart={props.onWhatIf} />
      <div className="sim-cover__actions">
        <Link className="btn btn--pop" to={aiLessonPath(lesson.slug)}>
          {t('ai.done.toLesson')}
        </Link>
        <button type="button" className="btn btn--ghost" onClick={props.onAgain}>
          {t('labCta.again')}
        </button>
      </div>
      <Link className="completion__case" to="/practice">
        {t('done.back')}
      </Link>
    </dialog>
  )
}
