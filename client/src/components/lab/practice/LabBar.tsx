import { Link } from 'react-router'
import { useI18n } from '../../../i18n'
import { formatDuration } from '../../simulation/activeTimer'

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
  const progress = t('labPractice.progress', { n: ticked, total })
  return (
    <div className="mission-bar lab-bar">
      <Link to="/practice" className="mission-bar__exit" aria-label={t('sim.exitShort')}>
        <span className="mission-bar__long">{t('sim.exit')}</span>
        <span className="mission-bar__short" aria-hidden="true">←</span>
      </Link>
      <h1 className="mission-bar__name">{props.name}</h1>
      <div className="mission-bar__progress">
        <span className="mission-bar__long">{progress}</span>
        <span className="mission-bar__short" aria-hidden="true">{ticked}/{total}</span>
        <div
          className="mission-bar__meter"
          role="progressbar"
          aria-label={t('labPractice.progressLabel')}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={ticked}
          aria-valuetext={progress}
        >
          <span style={{ width: `${total ? (ticked / total) * 100 : 0}%` }} />
        </div>
      </div>
      {props.whatIf ? (
        <p className="lab-bar__what-if" role="status">
          <strong>{t('learn.whatIfBanner', { label: props.whatIf.label })}</strong>
          {props.whatIf.removed.length > 0 && (
            <span className="lab-bar__what-if-removed"> {t('learn.notInWhatIf', { name: props.whatIf.removed.join(', ') })}</span>
          )}
        </p>
      ) : (
        <p className="mission-bar__timer">
          <span aria-hidden="true">⏱ </span>
          <time role="timer" aria-label={t('labPractice.timerLabel')} dateTime={`PT${seconds}S`}>
            {formatDuration(seconds)}
          </time>
          <span className="mission-bar__estimate mission-bar__long"> / {t('sim.estimate', { n: props.estimatedMinutes })}</span>
        </p>
      )}
      <span className="mission-bar__guide-wrap lab-bar__steps-wrap">
        <button
          type="button"
          className={`btn btn--ghost lab-bar__steps ${props.nudgeSteps ? 'is-nudging' : ''}`.trim()}
          onClick={props.onSteps}
          aria-describedby={props.nudgeSteps ? 'lab-steps-nudge' : undefined}
        >
          <span aria-hidden="true">☰</span> <span className="mission-bar__long">{t('labPractice.steps')}</span>
          <span className="visually-hidden mission-bar__short-label">{t('labPractice.steps')}</span>
        </button>
        {props.nudgeSteps && (
          <span id="lab-steps-nudge" role="tooltip" className="mission-bar__nudge lab-bar__nudge">
            {t('labPractice.stuck')}
          </span>
        )}
      </span>
      {props.onReset && (
        <button type="button" className="btn btn--ghost lab-bar__reset" onClick={props.onReset}>
          <span aria-hidden="true">↺</span> <span className="mission-bar__long">{t('labPractice.reset')}</span>
          <span className="visually-hidden mission-bar__short-label">{t('labPractice.reset')}</span>
        </button>
      )}
      <button type="button" className="btn btn--ghost lab-bar__safety" onClick={props.onSafety}>
        <span aria-hidden="true">⚠</span> <span className="mission-bar__long">{t('labPractice.safety')}</span>
        <span className="visually-hidden mission-bar__short-label">{t('labPractice.safety')}</span>
      </button>
      {props.whatIf ? (
        <button type="button" className="btn btn--ghost lab-bar__stop" onClick={props.whatIf.onStop}>
          {t('learn.stop')}
        </button>
      ) : (
        <button
          type="button"
          className="btn btn--ghost mission-bar__coach lab-bar__coach"
          aria-pressed={props.coachEnabled}
          aria-label={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
          title={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
          onClick={props.onToggleCoach}
        >
          <span aria-hidden="true">🤖</span> <span className="mission-bar__long">{t('coach.setting')}</span>
        </button>
      )}
    </div>
  )
}
