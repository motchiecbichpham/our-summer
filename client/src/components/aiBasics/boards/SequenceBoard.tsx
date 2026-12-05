import { type AiSequenceActivity, type AiSequenceState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { addStep, moveStep, removeStep, runNow } from '../aiBoard'
import { runProgram } from '../aiRules'

type SequenceBoardProps = {
  activity: AiSequenceActivity
  state: AiSequenceState
  onChange: (next: AiSequenceState) => void
  readOnly: boolean
}

/** Sequence (lesson 2): put step cards in order and "Run". The robot plays them literally and stops at a broken one. */
export function SequenceBoard({ activity, state, onChange, readOnly }: SequenceBoardProps) {
  const { t } = useI18n()
  const label = (id: string) => activity.steps.find((s) => s.id === id)?.label ?? id
  const free = activity.steps.filter((s) => !state.program.includes(s.id))
  const lastRun = state.runs[state.runs.length - 1] ?? null
  const run = lastRun ? runProgram(lastRun, activity) : null

  return (
    <div className="ai-sequence">
      <section className="ai-sequence__steps" aria-labelledby="ai-seq-steps">
        <h3 id="ai-seq-steps" className="ai-board__title">{t('ai.seq.steps')}</h3>
        {free.length === 0 ? (
          <p className="ai-board__empty">{t('ai.seq.allUsed')}</p>
        ) : (
          <ul className="ai-sequence__free">
            {free.map((s) => (
              <li key={s.id}>
                <button type="button" className="ai-card ai-card--step" disabled={readOnly} onClick={() => onChange(addStep(state, s.id))}>
                  <span aria-hidden="true">+ </span>
                  <span className="ai-card__label">{s.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ai-sequence__program" aria-labelledby="ai-seq-program">
        <h3 id="ai-seq-program" className="ai-board__title">{t('ai.seq.program')}</h3>
        {state.program.length === 0 ? (
          <p className="ai-board__empty">{t('ai.seq.empty')}</p>
        ) : (
          <ol className="ai-program">
            {state.program.map((id, i) => (
              <li key={id} className="ai-program__step">
                <span className="ai-program__label">{label(id)}</span>
                {!readOnly && (
                  <span className="ai-program__tools">
                    <button
                      type="button"
                      className="ai-program__tool"
                      aria-label={t('ai.seq.up', { step: label(id) })}
                      disabled={i === 0}
                      onClick={() => onChange(moveStep(state, i, -1))}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ai-program__tool"
                      aria-label={t('ai.seq.down', { step: label(id) })}
                      disabled={i === state.program.length - 1}
                      onClick={() => onChange(moveStep(state, i, 1))}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="ai-program__tool"
                      aria-label={t('ai.seq.remove', { step: label(id) })}
                      onClick={() => onChange(removeStep(state, i))}
                    >
                      ✕
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
        {!readOnly && (
          <div className="ai-board__actions">
            <button type="button" className="btn btn--pop" disabled={state.program.length === 0} onClick={() => onChange(runNow(state))}>
              {t('ai.seq.run')}
            </button>
          </div>
        )}
      </section>

      <section className="ai-sequence__robot" aria-labelledby="ai-seq-robot" aria-live="polite">
        <h3 id="ai-seq-robot" className="ai-board__title">
          <span aria-hidden="true">🤖 </span>
          {t('ai.seq.robot')}
        </h3>
        {!lastRun || !run ? (
          <p className="ai-board__empty">{t('ai.seq.notRun')}</p>
        ) : (
          <>
            <ol className="ai-robot">
              {lastRun.slice(0, run.played).map((id) => (
                <li key={id} className="ai-robot__step is-right">
                  <span aria-hidden="true">✓ </span>
                  {label(id)}
                </li>
              ))}
              {run.stoppedAt && (
                <li className="ai-robot__step is-wrong">
                  <span aria-hidden="true">✕ </span>
                  {label(run.stoppedAt)}
                </li>
              )}
            </ol>
            <p className={`ai-robot__says ${run.ok ? 'is-right' : 'is-wrong'}`}>“{run.message}”</p>
          </>
        )}
      </section>
    </div>
  )
}
