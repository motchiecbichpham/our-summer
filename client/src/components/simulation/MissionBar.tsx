import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { CASES_PATH, guidePath } from '../../lib/paths'
import { CoachToggle } from '../coach/CoachToggle'
import { PlayExit, PlayProgress, PlayTimer, PlayTool } from '../play/PlayBar'
import { Icon } from '../ui'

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
  return (
    <div className="mission-bar">
      <PlayExit to={CASES_PATH} onExit={props.onExit} />
      <h1 className="mission-bar__name">{props.name}</h1>
      <PlayProgress
        done={progress}
        total={total}
        label={t('sim.progressLabel')}
        text={t('sim.progress', { n: progress, total })}
      />
      <PlayTimer seconds={seconds} minutes={props.estimatedMinutes} label={t('sim.timerLabel')} />
      <PlayTool icon="eye" label={t('sim.photo')} className="mission-bar__photo" onClick={props.onPhoto} />
      <CoachToggle enabled={props.coachEnabled} onToggle={props.onToggleCoach} />
      <PlayTool
        icon={props.soundOn ? 'sound' : 'soundOff'}
        label={t(props.soundOn ? 'sim.soundOn' : 'sim.soundOff')}
        className="play-tool--icon"
        aria-pressed={props.soundOn}
        title={t(props.soundOn ? 'sim.soundOn' : 'sim.soundOff')}
        onClick={props.onToggleSound}
      />
      <span className="mission-bar__guide-wrap">
        <Link
          to={guidePath(slug)}
          className={`play-tool ${props.nudgeGuide ? 'is-nudging' : ''}`.trim()}
          onClick={props.onGuide}
          aria-describedby={props.nudgeGuide ? 'guide-nudge' : undefined}
        >
          <Icon name="book" size={22} stroke={2.5} />
          <span className="play-tool__label">{t('sim.guide')}</span>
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
