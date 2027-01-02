import { Link } from 'react-router'
import { type PracticeSession, type StarResult } from '../../api/types'
import { useI18n } from '../../i18n'
import { CASES_PATH } from '../../lib/paths'
import { DoneDialog } from '../play/DoneDialog'
import { StarsCelebration } from '../stars/StarsCelebration'
import { formatDuration } from './activeTimer'
import { OutputPhoto } from './OutputPanel'
import { Pill } from '../ui'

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
  return (
    <DoneDialog title={t('done.title')}>
      <p className="done__facts">
        <Pill tone="blue">{t('done.time', { time: formatDuration(props.seconds) })}</Pill>
        <Pill tone="green">{props.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: props.mistakes })}</Pill>
        {props.attempt > 1 && props.bestSeconds !== null && (
          <Pill tone="amber">{t('done.best', { time: formatDuration(props.bestSeconds) })}</Pill>
        )}
      </p>
      {props.stars && <StarsCelebration stars={props.stars} />}
      <OutputPhoto image={props.image} />
      <div className="done__actions">
        <Link className="btn btn--pop btn--big" to={CASES_PATH}>{t('detail.back')}</Link>
        <button type="button" className="btn btn--ghost btn--big" onClick={props.onAgain}>{t('done.again')}</button>
      </div>
      <Link className="done__link" to={`/case-studies/${props.slug}`}>{t('signin.backToCase')}</Link>
    </DoneDialog>
  )
}
