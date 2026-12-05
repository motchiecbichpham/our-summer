import { useId } from 'react'
import { useI18n } from '../../../i18n'
import { clock } from './recapTimeline'

type RecapControlsProps = {
  playing: boolean
  disabled: boolean
  time: number
  duration: number
  stops: number[]
  answered: number
  captions: boolean
  transcript: boolean
  transcriptId: string
  onToggle: () => void
  onSeek: (seconds: number) => void
  onCaptions: () => void
  onTranscript: () => void
}

const percent = (t: number, duration: number) => `${duration > 0 ? Math.min(100, (t / duration) * 100) : 0}%`

/** Play/pause, the seek bar with the 2 stops as dots, captions and the transcript (docs/specs/ai-lesson-recap.md, 4). */
export function RecapControls(props: RecapControlsProps) {
  const { t } = useI18n()
  const keysId = useId()
  const { duration } = props
  return (
    <div className="recap-controls">
      <button
        type="button"
        className="btn btn--tool recap-controls__play"
        onClick={props.onToggle}
        disabled={props.disabled}
        aria-label={props.playing ? t('recap.pause') : t('recap.play')}
      >
        <span aria-hidden="true">{props.playing ? '❚❚' : '▶'}</span>
      </button>
      <div className="recap-controls__track">
        <input
          type="range"
          className="recap-controls__seek"
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(props.time, duration)}
          disabled={props.disabled}
          aria-label={t('recap.seek')}
          aria-valuetext={`${clock(props.time)} / ${clock(duration)}`}
          aria-describedby={keysId}
          onChange={(e) => props.onSeek(Number(e.target.value))}
        />
        {props.stops.map((stop, i) => (
          <span
            key={stop}
            className={`recap-controls__dot ${i < props.answered ? 'is-done' : ''}`.trim()}
            style={{ left: percent(stop, duration) }}
            title={i < props.answered ? t('recap.stopDotDone', { n: i + 1 }) : t('recap.stopDot', { n: i + 1 })}
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="recap-controls__time">
        {clock(props.time)} / {clock(duration)}
      </span>
      <button
        type="button"
        className={`btn btn--tool recap-controls__toggle ${props.captions ? 'is-on' : ''}`.trim()}
        aria-pressed={props.captions}
        onClick={props.onCaptions}
      >
        <span aria-hidden="true">CC</span>
        <span className="visually-hidden">{t('recap.captions')}</span>
      </button>
      <button
        type="button"
        className={`btn btn--tool recap-controls__toggle ${props.transcript ? 'is-on' : ''}`.trim()}
        aria-expanded={props.transcript}
        aria-controls={props.transcriptId}
        onClick={props.onTranscript}
      >
        <span aria-hidden="true">⧉ </span>
        {t('recap.transcript')}
      </button>
      <p id={keysId} className="recap-controls__keys">
        {t('recap.keys')}
      </p>
    </div>
  )
}
