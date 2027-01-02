import { useI18n } from '../../../i18n'
import { CoachToggle } from '../../coach/CoachToggle'
import { LAB_PATH } from '../../../lib/paths'
import { PlayExit, PlayProgress, PlayTimer, PlayTool } from '../../play/PlayBar'

type LabBarProps = {
  name: string
  ticked: number
  total: number
  seconds: number
  estimatedMinutes: number
  nudgeSteps: boolean
  onSteps: () => void
  onSafety: () => void
  /** Pin, the coach: the same setting as in the case missions. */
  coachEnabled: boolean
  onToggleCoach: () => void
  /** Shown while there is a bench to reset; opens the "Start again?" screen. */
  onReset: (() => void) | null
  /** A What if run: its banner and Stop, in place of the timer and the coach toggle. */
  whatIf?: { label: string; removed: string[]; onStop: () => void } | null
}

/** Exit, name, step progress, timer, Steps (small screens), Safety and the coach toggle. */
export function LabBar(props: LabBarProps) {
  const { t } = useI18n()
  const { ticked, total, seconds } = props
  return (
    <div className="mission-bar lab-bar">
      <PlayExit to={LAB_PATH} />
      <h1 className="mission-bar__name">{props.name}</h1>
      <PlayProgress
        done={ticked}
        total={total}
        label={t('labPractice.progressLabel')}
        text={t('labPractice.progress', { n: ticked, total })}
      />
      {props.whatIf ? (
        <p className="lab-bar__what-if" role="status">
          <strong>{t('learn.whatIfBanner', { label: props.whatIf.label })}</strong>
          {props.whatIf.removed.length > 0 && (
            <span className="lab-bar__what-if-removed"> {t('learn.notInWhatIf', { name: props.whatIf.removed.join(', ') })}</span>
          )}
        </p>
      ) : (
        <PlayTimer seconds={seconds} minutes={props.estimatedMinutes} label={t('labPractice.timerLabel')} />
      )}
      <span className="mission-bar__guide-wrap lab-bar__steps-wrap">
        <PlayTool
          icon="list"
          label={t('labPractice.steps')}
          className={props.nudgeSteps ? 'is-nudging' : ''}
          onClick={props.onSteps}
          aria-describedby={props.nudgeSteps ? 'lab-steps-nudge' : undefined}
        />
        {props.nudgeSteps && (
          <span id="lab-steps-nudge" role="tooltip" className="mission-bar__nudge lab-bar__nudge">
            {t('labPractice.stuck')}
          </span>
        )}
      </span>
      <PlayTool icon="shield" label={t('labPractice.safety')} className="lab-bar__safety" onClick={props.onSafety} />
      {props.onReset && <PlayTool icon="restart" label={t('labPractice.reset')} onClick={props.onReset} />}
      {props.whatIf ? (
        <PlayTool icon="close" label={t('learn.stop')} onClick={props.whatIf.onStop} />
      ) : (
        <CoachToggle enabled={props.coachEnabled} onToggle={props.onToggleCoach} />
      )}
    </div>
  )
}
