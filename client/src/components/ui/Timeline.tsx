import { type CSSProperties } from 'react'

type TimelineProps = {
  title: string
  steps: string[]
  /** zero-based index of the current step */
  current: number
  onSelect: (index: number) => void
}

/** Numbered steps of a story; students can jump back to any step. */
export function Timeline({ title, steps, current, onSelect }: TimelineProps) {
  const n = steps.length
  const fill = n > 1 ? (current / (n - 1)) * 100 : 0
  const style = { '--n': n } as CSSProperties

  return (
    <div className="card timeline">
      <div className="timeline__head">
        <h3 className="eyebrow">{title}</h3>
        <span className="timeline__count">
          Step {current + 1} / {n}
        </span>
      </div>
      <div className="timeline__track" style={style}>
        <div className="timeline__rail">
          <span className="timeline__rail-fill" style={{ width: `${fill}%` }} />
        </div>
        <ol className="timeline__steps">
          {steps.map((label, i) => {
            const state = i < current ? 'is-done' : i === current ? 'is-current' : ''
            return (
              <li key={label}>
                <button
                  type="button"
                  className={`timeline__step ${state}`.trim()}
                  aria-current={i === current ? 'step' : undefined}
                  onClick={() => onSelect(i)}
                >
                  <span className="timeline__dot">{i + 1}</span>
                  <span className="timeline__label">{label}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
