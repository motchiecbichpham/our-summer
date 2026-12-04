import { type AiNextWordActivity, type AiNextWordState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { chooseWord, clearSentence } from '../aiBoard'
import { leastLikely, nextWords } from '../aiRules'

type NextWordBoardProps = {
  activity: AiNextWordActivity
  state: AiNextWordState
  onChange: (next: AiNextWordState) => void
  readOnly: boolean
}

/**
 * Next word (lesson 7): build each sentence one word at a time from the machine's 3 likeliest next words. The
 * "unlikely" sentence always takes the least likely one, to show what the machine never picks on its own.
 */
export function NextWordBoard({ activity, state, onChange, readOnly }: NextWordBoardProps) {
  const { t } = useI18n()
  const text = (id: string) => activity.words.find((w) => w.id === id)?.text ?? id

  return (
    <div className="ai-words">
      {activity.sentences.map((sentence) => {
        const words = state.sentences.find((s) => s.sentence === sentence.id)?.words ?? []
        const last = words.length > 0 ? (words[words.length - 1] as string) : sentence.start
        const complete = words.length >= sentence.length
        const least = leastLikely(activity, last)
        return (
          <section key={sentence.id} className="ai-sentence" aria-labelledby={`ai-sentence-${sentence.id}`}>
            <h3 id={`ai-sentence-${sentence.id}`} className="ai-board__title">
              {t(sentence.kind === 'likely' ? 'ai.words.likely' : 'ai.words.unlikely')}
            </h3>
            <p className="ai-sentence__text" aria-live="polite">
              {[sentence.start, ...words].map(text).join(' ')}
              {!complete && <span className="ai-sentence__gap" aria-hidden="true"> ___</span>}
              {complete && <span aria-hidden="true"> ✓</span>}
            </p>
            {!complete && (
              <ul className="ai-sentence__options" aria-label={t('ai.words.options')}>
                {nextWords(activity, last).map((option) => {
                  const allowed = sentence.kind === 'likely' || option.word === least
                  return (
                    <li key={option.word}>
                      <button
                        type="button"
                        className="ai-word"
                        disabled={readOnly || !allowed}
                        onClick={() => onChange(chooseWord(state, sentence.id, option.word))}
                      >
                        <span className="ai-word__text">{text(option.word)}</span>
                        <span className="ai-word__percent">{t('ai.words.percent', { n: option.percent })}</span>
                        <span className="ai-meter" aria-hidden="true">
                          <span style={{ width: `${option.percent}%` }} />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
            {!readOnly && words.length > 0 && (
              <button type="button" className="btn btn--ghost ai-sentence__clear" onClick={() => onChange(clearSentence(state, sentence.id))}>
                {t('ai.words.clear')}
              </button>
            )}
          </section>
        )
      })}
    </div>
  )
}
