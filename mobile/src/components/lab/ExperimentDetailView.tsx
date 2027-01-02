import { useI18n } from '../../i18n/useI18n'
import { type ExperimentDetail, type MessageKey } from '../../shared'
import { difficultyFact, minutesFact } from '../data/factDisplay'
import { NumberedList, PageHeading, Section } from '../layout'
import { FactTiles, Pill } from '../ui'
import { topics } from './labDisplay'
import { LearningSections } from './learning/LearningSections'
import { MaterialsList } from './MaterialsList'
import { SafetyCallout } from './SafetyCallout'
import { TryItSection } from './TryItSection'

/**
 * An experiment in the order of docs/specs/experiment-detail.md: heading and facts, what you need, stay safe, steps,
 * what happens and why (with its guess and recall), then what the virtual lab offers. The button into the lab stays at
 * the bottom of the screen; the lab's intro shows the safety notes again.
 */
export function ExperimentDetailView({ experiment }: { experiment: ExperimentDetail }) {
  const { t, lang } = useI18n()
  const topic = topics[experiment.topic]
  const steps = experiment.steps.length
  const stepsKey = new Intl.PluralRules(lang).select(steps) === 'one' ? 'lab.steps_one' : 'lab.steps_other'

  return (
    <>
      <PageHeading tag={<Pill label={t(topic.labelKey)} tone={topic.tone} />} title={experiment.name} lead={experiment.shortDescription} />
      <FactTiles
        facts={[
          minutesFact(experiment.estimatedMinutes, t),
          { icon: 'steps', label: t(stepsKey, { count: steps }), tone: 'purple' },
          difficultyFact(experiment.difficulty, t),
          { icon: 'age', label: t(`ageGroup.${experiment.ageGroup}` as MessageKey), tone: 'sun' },
        ]}
      />
      {experiment.materials.length > 0 ? (
        <Section title={t('experiment.needs')}>
          <MaterialsList materials={experiment.materials} />
        </Section>
      ) : null}
      <SafetyCallout notes={experiment.safety} needsAdult={experiment.needsAdult} />
      {steps > 0 ? (
        <Section title={t('experiment.steps')}>
          <NumberedList items={experiment.steps.map((step) => ({ key: step.position, text: step.text }))} textTestID="step-text" />
        </Section>
      ) : null}
      <LearningSections key={`${experiment.slug}:${lang}`} experiment={experiment} />
      {experiment.hasLab ? <TryItSection experiment={experiment} /> : null}
    </>
  )
}
