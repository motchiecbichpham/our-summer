import { type LabSession } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { Icon } from '../../ui'

export type ContentsView = {
  name: string
  lines: { key: string; text: string; wrong: boolean }[]
  reaction: string | null
} | null

type StepsPanelProps = {
  experiment: LabSession['experiment']
  steps: LabSession['steps']
  ticked: Set<number>
  contents: ContentsView
  problems: number
}

/** "Aim for this", the steps with their ticks, the selected container's contents and the problem count. */
export function StepsPanel({ experiment, steps, ticked, contents, problems }: StepsPanelProps) {
  const { t, lang } = useI18n()
  const problemKey = new Intl.PluralRules(lang).select(problems) === 'one' ? 'labSteps.problems_one' : 'labSteps.problems_other'
  const next = steps.find((step) => !ticked.has(step.position))?.position ?? null
  return (
    <div className="steps-panel">
      <section className="steps-panel__section">
        <h2 className="eyebrow">{t('labSteps.aim')}</h2>
        <img className="steps-panel__cover" src={experiment.coverImage.url} alt={experiment.coverImage.alt} />
      </section>
      <section className="steps-panel__section">
        <h2 className="eyebrow">{t('labSteps.title')}</h2>
        <ol className="steps-panel__steps">
          {steps.map((step) => {
            const done = ticked.has(step.position)
            return (
              <li
                key={step.position}
                className={`steps-panel__step ${done ? 'is-done' : ''} ${step.position === next ? 'is-next' : ''}`.trim()}
              >
                <span className="steps-panel__mark" aria-hidden="true">
                  {done ? <Icon name="check" size={20} stroke={3.5} /> : step.position}
                </span>
                <span>
                  {step.text}
                  {done && <span className="visually-hidden"> ({t('labSteps.ticked')})</span>}
                </span>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="steps-panel__section" aria-live="polite">
        {contents ? (
          <>
            <h2 className="eyebrow">{t('labSteps.inThe', { name: contents.name })}</h2>
            {contents.lines.length === 0 ? (
              <p className="steps-panel__empty">{t('labSteps.empty')}</p>
            ) : (
              <ul className="steps-panel__contents">
                {contents.lines.map((line) => (
                  <li key={line.key} className={line.wrong ? 'is-wrong' : undefined}>
                    {line.text}
                    {line.wrong && (
                      <>
                        {' '}
                        <span aria-hidden="true">✕</span>
                        <span className="visually-hidden"> {t('labSteps.wrong')}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {contents.reaction && <p className="steps-panel__reaction">{contents.reaction}</p>}
          </>
        ) : (
          <p className="steps-panel__empty">{t('labSteps.noContainer')}</p>
        )}
        <p className={`steps-panel__problems ${problems > 0 ? 'is-wrong' : 'is-ok'}`}>
          {problems > 0 ? t(problemKey, { count: problems }) : t('labSteps.noProblems')}
        </p>
      </section>
    </div>
  )
}
