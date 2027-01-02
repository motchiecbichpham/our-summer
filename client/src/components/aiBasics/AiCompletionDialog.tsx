import { Link } from 'react-router'
import { type AiSession, type AiWhatIfView, type StarResult } from '../../api/types'
import { useI18n } from '../../i18n'
import { aiLessonPath, aiLevelPath, aiPracticePath } from '../../lib/paths'
import { WhatIfPanel } from '../lab/learning/WhatIfPanel'
import { formatDuration } from '../simulation/activeTimer'
import { DoneDialog } from '../play/DoneDialog'
import { StarsCelebration } from '../stars/StarsCelebration'
import { Pill } from '../ui'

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
  const { lesson } = props.session
  return (
    <DoneDialog title={t('ai.done.title')}>
      <p className="done__facts">
        <Pill tone="blue">{t('labDone.time', { time: formatDuration(props.seconds) })}</Pill>
        <Pill tone="green">{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</Pill>
        {props.attempt > 1 && props.bestSeconds !== null && (
          <Pill tone="amber">{t('done.best', { time: formatDuration(props.bestSeconds) })}</Pill>
        )}
      </p>
      <div className="ai-learned">
        <strong>{t('ai.done.learned')}</strong>
        <p>{lesson.bigIdea}</p>
      </div>
      {props.stars && <StarsCelebration stars={props.stars} />}
      <WhatIfPanel whatIfs={props.session.learning.whatIfs} onStart={props.onWhatIf} />
      <div className="done__actions">
        <Link className="btn btn--pop btn--big" to={aiLevelPath(lesson.level)}>
          {t('ai.practice.toLessons')}
        </Link>
        <Link className="btn btn--ghost btn--big" to={aiPracticePath(lesson.slug)}>
          {t('ai.practice.cta')}
        </Link>
        <button type="button" className="btn btn--ghost btn--big" onClick={props.onAgain}>
          {t('labCta.again')}
        </button>
      </div>
      <Link className="done__link" to={aiLessonPath(lesson.slug)}>
        {t('ai.done.toLesson')}
      </Link>
    </DoneDialog>
  )
}
