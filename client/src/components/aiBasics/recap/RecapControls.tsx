import { useI18n } from '../../../i18n'
import { clock } from './recapPlayer'

type RecapControlsProps = {
  time: number
  duration: number
  stops: readonly number[]
  /** How many stops are answered: their dots are filled. */
  answered: number
  playing: boolean
  /** Off while a question is open or the results show. */
  disabled: boolean
  captions: boolean
  transcript: boolean
  transcriptId: string
  onPlayPause: () => void
  onSeek: (time: number) => void
  onCaptions: () => void
  onTranscript: () => void
}

/** Play/pause, the seek bar with the 2 stops as dots, the time, CC and the transcript (spec 4, "Controls"). */
export function RecapControls(props: RecapControlsProps) {
  const { t } = useI18n()
  const { time, duration, stops, answered, playing, disabled } = props
  const percent = (s: number) => `${(100 * s) / duration}%`

  return (
    <div className="recap__controls">
      <button
        type="button"
        className="btn btn--tool recap__play"
        onClick={props.onPlayPause}
        disabled={disabled}
        aria-label={playing ? t('recap.pause') : t('recap.play')}
      >
        <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
      </button>
      <div className="recap__track">
        <input
          type="range"
          className="recap__seek"
          min={0}
          max={duration}
          step={0.1}
          value={time}
          disabled={disabled}
          aria-label={t('recap.seek')}
          aria-valuetext={`${clock(time)} / ${clock(duration)}`}
          onChange={(e) => props.onSeek(Number(e.target.value))}
        />
        {stops.map((s, i) => (
          <span
            key={s}
            className={`recap__dot ${i < answered ? 'is-done' : ''}`.trim()}
            style={{ left: percent(s) }}
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="recap__time">
        {clock(time)} / {clock(duration)}
      </span>
      <span className="visually-hidden">{t('recap.answered', { n: answered, total: stops.length })}</span>
      <div className="recap__toggles">
        <button
          type="button"
          className="btn btn--tool recap__toggle"
          aria-pressed={props.captions}
          onClick={props.onCaptions}
          title={t('recap.captions')}
        >
          <span aria-hidden="true">CC</span>
          <span className="visually-hidden">{t('recap.captions')}</span>
        </button>
        <button
          type="button"
          className="btn btn--tool recap__toggle"
          aria-pressed={props.transcript}
          aria-controls={props.transcriptId}
          onClick={props.onTranscript}
          title={t('recap.transcript')}
        >
          <span aria-hidden="true">⧉</span>
          <span className="visually-hidden">{t('recap.transcript')}</span>
        </button>
      </div>
    </div>
  )
}
