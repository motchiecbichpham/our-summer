import { type AiTrainActivity, type AiTrainState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { testNow, toggleExample } from '../aiBoard'
import { testResults } from '../aiRules'

type TrainBoardProps = {
  activity: AiTrainActivity
  state: AiTrainState
  onChange: (next: AiTrainState) => void
  readOnly: boolean
}

/**
 * Train (lessons 3, 4, 5): choose the examples the machine learns from, then "Test it". Each test item gets the
 * machine's label and how sure it is, in text and as a bar, and the score counts the right labels (FR-4).
 */
export function TrainBoard({ activity, state, onChange, readOnly }: TrainBoardProps) {
  const { t } = useI18n()
  const classOf = (id: string | null) => activity.classes.find((c) => c.id === id)
  const lastTest = state.tests[state.tests.length - 1] ?? null
  const results = lastTest ? testResults(lastTest, activity) : []
  const score = results.filter((r) => r.correct).length

  return (
    <div className="ai-train">
      <section className="ai-train__examples" aria-labelledby="ai-train-examples">
        <div className="ai-board__head">
          <h3 id="ai-train-examples" className="ai-board__title">{t('ai.train.examples')}</h3>
          <p className="ai-train__count">{t('ai.train.count', { n: state.training.length, total: activity.examples.length })}</p>
        </div>
        <p className="ai-board__hint">{t('ai.train.hint')}</p>
        <ul className="ai-train__grid">
          {activity.examples.map((e) => {
            const chosen = state.training.includes(e.id)
            return (
              <li key={e.id}>
                <button
                  type="button"
                  className={`ai-card ai-card--example ${chosen ? 'is-chosen' : ''}`.trim()}
                  aria-pressed={chosen}
                  disabled={readOnly}
                  onClick={() => onChange(toggleExample(state, e.id))}
                >
                  <span className="ai-card__emoji" aria-hidden="true">{e.emoji}</span>
                  <span className="ai-card__label">{e.label}</span>
                  <span className="ai-card__tag">
                    {classOf(e.answer)?.emoji} {classOf(e.answer)?.label}
                  </span>
                  {chosen && <span className="ai-card__check" aria-hidden="true">✓</span>}
                </button>
              </li>
            )
          })}
        </ul>
        {!readOnly && (
          <div className="ai-board__actions">
            <button
              type="button"
              className="btn btn--pop"
              disabled={state.training.length === 0}
              onClick={() => onChange(testNow(state))}
            >
              {t('ai.train.test')}
            </button>
            {state.training.length === 0 && <p className="ai-board__hint">{t('ai.train.needOne')}</p>}
          </div>
        )}
      </section>

      <section className="ai-train__results" aria-labelledby="ai-train-results" aria-live="polite">
        <div className="ai-board__head">
          <h3 id="ai-train-results" className="ai-board__title">{t('ai.train.results')}</h3>
          {lastTest && (
            <p className={`ai-train__score ${score >= activity.target ? 'is-right' : ''}`.trim()}>
              {t('ai.train.score', { n: score, total: activity.tests.length, target: activity.target })}
            </p>
          )}
        </div>
        {!lastTest ? (
          <p className="ai-board__empty">{t('ai.train.notTested')}</p>
        ) : (
          <ul className="ai-results">
            {activity.tests.map((item) => {
              const r = results.find((x) => x.id === item.id)
              const label = classOf(r?.label ?? null)
              const right = !!r?.correct
              return (
                <li key={item.id} className={`ai-result ${right ? 'is-right' : 'is-wrong'}`}>
                  <span className="ai-result__mark" aria-hidden="true">{right ? '✓' : '✕'}</span>
                  <span className="ai-result__emoji" aria-hidden="true">{item.emoji}</span>
                  <span className="ai-result__text">
                    <span className="ai-result__label">{item.label}</span>
                    <span className="ai-result__guess">
                      {t('ai.train.says', { label: label?.label ?? '?', n: r?.confidence ?? 0 })}
                      <span className="visually-hidden"> {right ? t('ai.right') : t('ai.wrong')}</span>
                    </span>
                  </span>
                  <span className="ai-meter" aria-hidden="true">
                    <span style={{ width: `${r?.confidence ?? 0}%` }} />
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
