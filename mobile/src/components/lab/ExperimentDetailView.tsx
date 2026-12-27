import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type ExperimentDetail, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Cover } from '../lifeScience/Cover'
import { Pill } from '../ui'
import { LearningSections } from './learning/LearningSections'
import { topics } from './labDisplay'
import { MaterialsList } from './MaterialsList'
import { SafetyCallout } from './SafetyCallout'
import { StartLabButton } from './StartLabButton'
import { StepList } from './StepList'
import { TryItSection } from './TryItSection'

/**
 * An experiment in the order of docs/specs/experiment-detail.md: header, what you need, stay safe, steps, what happens
 * and why (with its guess and recall), then what the virtual lab offers. The button into the lab is in the header, beside
 * the topic tag; the lab's intro shows the safety notes again.
 */
export function ExperimentDetailView({ experiment }: { experiment: ExperimentDetail }) {
  const { t, lang } = useI18n()
  const topic = topics[experiment.topic]
  const steps = experiment.steps.length
  const stepsKey = new Intl.PluralRules(lang).select(steps) === 'one' ? 'lab.steps_one' : 'lab.steps_other'
  const meta = [
    t('cases.minutes', { n: experiment.estimatedMinutes }),
    t(stepsKey, { count: steps }),
    t(`ageGroup.${experiment.ageGroup}` as MessageKey),
    t(`difficulty.${experiment.difficulty}` as MessageKey),
  ].join(' · ')

  return (
    <View style={styles.main}>
      <Cover url={experiment.coverImage.url} alt={experiment.coverImage.alt} />
      <View testID="experiment-top-row" style={styles.topRow}>
        {/* The pill aligns itself to the top; its own box lets the row centre it on the button. */}
        <View>
          <Pill label={t(topic.labelKey)} tone={topic.tone} />
        </View>
        <StartLabButton experiment={experiment} />
      </View>
      <Text style={styles.meta}>{meta}</Text>
      <Text style={styles.lead}>{experiment.shortDescription}</Text>

      {experiment.materials.length > 0 ? (
        <Section title={t('experiment.needs')}>
          <MaterialsList materials={experiment.materials} />
        </Section>
      ) : null}
      <SafetyCallout notes={experiment.safety} needsAdult={experiment.needsAdult} />
      {steps > 0 ? (
        <Section title={t('experiment.steps')}>
          <StepList steps={experiment.steps} />
        </Section>
      ) : null}
      <LearningSections key={`${experiment.slug}:${lang}`} experiment={experiment} />
      <TryItSection experiment={experiment} />
    </View>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text role="heading" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[4] },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.space[2] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  lead: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  section: { gap: tokens.space[2] },
  sectionTitle: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink },
})
