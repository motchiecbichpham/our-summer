import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { guidePath } from '../../lib/safeNext'
import { formatDuration } from './activeTimer'

type MissionBarProps = {
  slug: string
  name: string
  progress: number
  total: number
  seconds: number
  estimatedMinutes: number
  nudgeGuide: boolean
  coachEnabled: boolean
  onToggleCoach: () => void
  soundOn: boolean
  onToggleSound: () => void
  onExit: () => void
  onGuide: () => void
  onPhoto: () => void
}

export function MissionBar(props: MissionBarProps) {
  const { t } = useI18n()
  const { slug, progress, total, seconds } = props
  const time = formatDuration(seconds)
  return (
    <div className="mission-bar">
      <Link to="/practice" className="mission-bar__exit" onClick={props.onExit} aria-label={t('sim.exitShort')}>
        <span className="mission-bar__long">{t('sim.exit')}</span>
        <span className="mission-bar__short" aria-hidden="true">←</span>
      </Link>
      <h1 className="mission-bar__name">{props.name}</h1>
      <div className="mission-bar__progress">
        <span className="mission-bar__long">{t('sim.progress', { n: progress, total })}</span>
        <span className="mission-bar__short" aria-hidden="true">{progress}/{total}</span>
        <div
          className="mission-bar__meter"
          role="progressbar"
          aria-label={t('sim.progressLabel')}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={progress}
          aria-valuetext={t('sim.progress', { n: progress, total })}
        >
          <span style={{ width: `${total ? (progress / total) * 100 : 0}%` }} />
        </div>
      </div>
      <p className="mission-bar__timer">
        <span aria-hidden="true">⏱ </span>
        <time role="timer" aria-label={t('sim.timerLabel')} dateTime={`PT${seconds}S`}>
          {time}
        </time>
        <span className="mission-bar__estimate mission-bar__long"> / {t('sim.estimate', { n: props.estimatedMinutes })}</span>
      </p>
      <button type="button" className="btn btn--ghost mission-bar__photo" onClick={props.onPhoto}>
        <span aria-hidden="true">📷</span> <span className="mission-bar__long">{t('sim.photo')}</span>
        <span className="visually-hidden mission-bar__short-label">{t('sim.photo')}</span>
      </button>
      <button
        type="button"
        className="btn btn--ghost mission-bar__coach"
        aria-pressed={props.coachEnabled}
        aria-label={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
        title={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
        onClick={props.onToggleCoach}
      >
        <span aria-hidden="true">🤖</span> <span className="mission-bar__long">{t('coach.setting')}</span>
      </button>
      <button
        type="button"
        className="btn btn--ghost mission-bar__sound"
        aria-pressed={props.soundOn}
        aria-label={props.soundOn ? t('sim.soundOn') : t('sim.soundOff')}
        title={props.soundOn ? t('sim.soundOn') : t('sim.soundOff')}
        onClick={props.onToggleSound}
      >
        <span aria-hidden="true">{props.soundOn ? '🔊' : '🔇'}</span>
      </button>
      <span className="mission-bar__guide-wrap">
        <Link
          to={guidePath(slug)}
          className={`btn btn--ghost mission-bar__guide ${props.nudgeGuide ? 'is-nudging' : ''}`.trim()}
          onClick={props.onGuide}
          aria-describedby={props.nudgeGuide ? 'guide-nudge' : undefined}
        >
          <span aria-hidden="true">📖</span> <span className="mission-bar__long">{t('sim.guide')}</span>
          <span className="visually-hidden mission-bar__short-label">{t('sim.guide')}</span>
        </Link>
        {props.nudgeGuide && (
          <span id="guide-nudge" role="tooltip" className="mission-bar__nudge">
            {t('sim.guideNudge')}
          </span>
        )}
      </span>
    </div>
  )
}
