import { useId, useState } from 'react'
import { type LearningOption } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { ChoiceList } from './ChoiceList'

/** What the panel needs of a What if: the lab's and AI Basics' both have it. */
export type WhatIfChoice = { id: string; label: string; question: string; options: LearningOption[]; done: boolean; myGuess: string | null }

type WhatIfPanelProps<W extends WhatIfChoice> = {
  whatIfs: W[]
  onStart: (whatIf: W, guessOptionId: string) => void
}

/** In the completion dialog: the What ifs, then the chosen one's question (docs/specs/lab-learning-loop.md, 4.3). */
export function WhatIfPanel<W extends WhatIfChoice>({ whatIfs, onStart }: WhatIfPanelProps<W>) {
  const { t } = useI18n()
  const id = useId()
  const [chosen, setChosen] = useState<W | null>(null)
  const [pick, setPick] = useState<string | null>(null)

  if (whatIfs.length === 0) return null
  return (
    <section className="what-ifs" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="what-ifs__title">
        {t('learn.whatIfTitle')}
      </h3>
      {!chosen ? (
        <>
          <p className="what-ifs__intro">{t('learn.whatIfIntro')}</p>
          <ul className="what-ifs__list">
            {whatIfs.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  className="btn btn--ghost what-ifs__item"
                  onClick={() => {
                    setChosen(w)
                    setPick(w.myGuess)
                  }}
                >
                  <span>{w.label}</span>
                  {w.done && <span className="what-ifs__done">✓ {t('learn.done')}</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="what-ifs__question">
          <p className="what-ifs__label">{chosen.label}</p>
          <ChoiceList name={`${id}-${chosen.id}`} legend={chosen.question} options={chosen.options} value={pick} onChange={setPick} />
          <div className="what-ifs__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setChosen(null)}>
              {t('learn.back')}
            </button>
            <button type="button" className="btn btn--pop" disabled={!pick} onClick={() => pick && onStart(chosen, pick)}>
              {t('learn.tryIt')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
