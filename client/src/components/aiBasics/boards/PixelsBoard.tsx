import { type AiPixelsActivity, type AiPixelsState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { checkNow, flipCell } from '../aiBoard'

type PixelsBoardProps = {
  activity: AiPixelsActivity
  state: AiPixelsState
  onChange: (next: AiPixelsState) => void
  readOnly: boolean
}

const rowsOf = (grid: string, width: number, height: number) =>
  Array.from({ length: height }, (_, r) => grid.slice(r * width, (r + 1) * width))

/** Pixels (lesson 6): tap cells to paint the picture; the number grid beside shows the same picture as 0 and 1. */
export function PixelsBoard({ activity, state, onChange, readOnly }: PixelsBoardProps) {
  const { t } = useI18n()
  const { width, height } = activity
  const rows = rowsOf(state.grid, width, height)
  const target = rowsOf(activity.target, width, height)
  const lastCheck = state.checks[state.checks.length - 1] ?? null
  const wrongCells = lastCheck ? [...lastCheck].filter((c, i) => c !== activity.target[i]).length : 0
  const columns = { gridTemplateColumns: `repeat(${width}, 1fr)` }

  return (
    <div className="ai-pixels">
      <section className="ai-pixels__target" aria-labelledby="ai-px-target">
        <h3 id="ai-px-target" className="ai-board__title">{t('ai.px.target')}</h3>
        <div className="ai-pixels__mini" style={columns} role="img" aria-label={t('ai.px.targetLabel')}>
          {[...activity.target].map((c, i) => (
            <span key={i} className={`ai-pixels__dot ${c === '1' ? 'is-on' : ''}`.trim()} />
          ))}
        </div>
      </section>

      <section className="ai-pixels__paint" aria-labelledby="ai-px-paint">
        <h3 id="ai-px-paint" className="ai-board__title">{t('ai.px.paint')}</h3>
        <div className="ai-pixels__grid" style={columns}>
          {[...state.grid].map((c, i) => (
            <button
              key={i}
              type="button"
              className={`ai-pixels__cell ${c === '1' ? 'is-on' : ''}`.trim()}
              aria-pressed={c === '1'}
              aria-label={t('ai.px.cell', { row: Math.floor(i / width) + 1, col: (i % width) + 1 })}
              disabled={readOnly}
              onClick={() => onChange(flipCell(state, i))}
            />
          ))}
        </div>
        {!readOnly && (
          <div className="ai-board__actions">
            <button type="button" className="btn btn--pop" onClick={() => onChange(checkNow(state))}>
              {t('ai.px.check')}
            </button>
          </div>
        )}
        {lastCheck && (
          <p className={`ai-pixels__result ${wrongCells === 0 ? 'is-right' : 'is-wrong'}`} aria-live="polite">
            <span aria-hidden="true">{wrongCells === 0 ? '✓ ' : '✕ '}</span>
            {wrongCells === 0 ? t('ai.px.match') : t('ai.px.wrongCells', { n: wrongCells })}
          </p>
        )}
      </section>

      <section className="ai-pixels__numbers" aria-labelledby="ai-px-numbers">
        <h3 id="ai-px-numbers" className="ai-board__title">{t('ai.px.numbers')}</h3>
        <ol className="ai-numbers">
          {rows.map((row, r) => (
            <li key={r} className={`ai-numbers__row ${row === target[r] ? 'is-right' : ''}`.trim()}>
              <code>{[...row].join(' ')}</code>
              {row === target[r] && (
                <span className="ai-numbers__ok">
                  <span aria-hidden="true">✓</span>
                  <span className="visually-hidden">{t('ai.px.rowRight')}</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
