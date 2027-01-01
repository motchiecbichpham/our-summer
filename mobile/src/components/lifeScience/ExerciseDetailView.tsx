import { Linking, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { ageRangeLabel, creditText, durationLabel, exerciseKindKey, helpNoteKey, type ExerciseCredit, type LifeScienceExerciseDetail } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinSays } from '../brand/PinSays'
import { difficultyFact } from '../data/factDisplay'
import { PageHeading, Section } from '../layout'
import { FactTiles, Pill, TextLink, type Fact } from '../ui'
import { ExerciseQuiz } from './ExerciseQuiz'
import { exerciseTopics } from './lifeDisplay'

/** An exercise: its task, the answer behind a button, and the credit its licence asks for. */
export function ExerciseDetailView({ exercise }: { exercise: LifeScienceExerciseDetail }) {
  const { t, lang } = useI18n()
  const topic = exerciseTopics[exercise.topic]
  const noteKey = helpNoteKey(exercise.kind)
  const facts: Fact[] = [
    { icon: 'age', label: ageRangeLabel(exercise.ageRange, t), tone: 'sky' },
    difficultyFact(exercise.difficulty, t),
    { icon: 'suggestion', label: t(exerciseKindKey(exercise.kind)), tone: 'purple' },
    ...(exercise.durationMinutes === null ? [] : [{ icon: 'timer', label: durationLabel(exercise.durationMinutes, lang, t), tone: 'sky' } as const]),
  ]

  return (
    <>
      <PageHeading tag={<Pill label={t(topic.labelKey)} tone={topic.tone} />} title={exercise.name} />
      <FactTiles facts={facts} />
      <Section title={t('exercise.task')}>
        <Text style={styles.task}>{exercise.task}</Text>
      </Section>
      {noteKey ? <PinSays>{t(noteKey)}</PinSays> : null}
      <ExerciseQuiz key={exercise.slug} questions={exercise.questions} answer={exercise.answer} />
      <Credit credit={exercise.credit} />
    </>
  )
}

const openLink = (url: string) => {
  Linking.openURL(url).catch((err: unknown) => console.warn('Could not open the link', err))
}

function Credit({ credit }: { credit: ExerciseCredit }) {
  const { t } = useI18n()
  return (
    <Section title={t('exercise.creditTitle')}>
      <Text style={text.small}>{creditText(credit, t)}</Text>
      <View style={styles.links}>
        <TextLink role="link" label={t('exercise.creditLicence', { licence: credit.licence })} onPress={() => openLink(credit.licenceUrl)} />
        <TextLink role="link" label={t('exercise.creditSource')} onPress={() => openLink(credit.sourceUrl)} />
      </View>
    </Section>
  )
}

const styles = StyleSheet.create({
  task: { ...text.body, color: tokens.color.ink },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: tokens.space[4] },
})
