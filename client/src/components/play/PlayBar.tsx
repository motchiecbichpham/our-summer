import { type ButtonHTMLAttributes } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { formatDuration } from '../simulation/activeTimer'
import { Icon, type IconName } from '../ui'

/** The round X that leaves a mission, a lab or an AI game for the list it belongs to (`to`). */
export function PlayExit({ to, onExit }: { to: string; onExit?: () => void }) {
  const { t } = useI18n()
  return (
    <Link to={to} className="play-exit" onClick={onExit} aria-label={t('sim.exitShort')} title={t('sim.exitShort')}>
      <Icon name="close" size={24} stroke={3} />
    </Link>
  )
}

/** More steps than this and the segments get too thin: one continuous bar instead. */
const MAX_SEGMENTS = 8

type PlayProgressProps = { done: number; total: number; label: string; text: string; tone?: 'sun' | 'green' }

/** The steps so far: one segment per step (the next one in yellow), or a bar when there are many. */
export function PlayProgress({ done, total, label, text, tone = 'green' }: PlayProgressProps) {
  const segmented = total <= MAX_SEGMENTS
  return (
    <div className="play-progress">
      <div
        className={`play-progress__track play-progress__track--${segmented ? 'segments' : tone}`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={text}
      >
        {segmented ? (
          Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < done ? 'is-done' : i === done ? 'is-next' : undefined} />
          ))
        ) : (
          <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        )}
      </div>
      <span className="play-progress__text">{text}</span>
    </div>
  )
}

export function PlayTimer({ seconds, minutes, label }: { seconds: number; minutes: number; label: string }) {
  const { t } = useI18n()
  return (
    <p className="play-timer">
      <Icon name="clock" size={20} stroke={2.5} />
      <time role="timer" aria-label={label} dateTime={`PT${seconds}S`}>
        {formatDuration(seconds)}
      </time>
      <span className="play-timer__estimate"> / {t('sim.estimate', { n: minutes })}</span>
    </p>
  )
}

type PlayToolProps = ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string }

/** A chip in the bar: icon and label; the icon alone (the label for screen readers) when there's little room. */
export function PlayTool({ icon, label, className = '', ...rest }: PlayToolProps) {
  return (
    <button type="button" className={`play-tool ${className}`.trim()} {...rest}>
      <Icon name={icon} size={22} stroke={2.5} />
      <span className="play-tool__label">{label}</span>
    </button>
  )
}
