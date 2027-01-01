import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { LIFE_EXERCISES_PATH } from '../../navigation/paths'
import { ageRangeLabel, durationLabel, exerciseKindKey, type LifeScienceExerciseSummary } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { difficultyView } from '../data/factDisplay'
import { CoverCard } from '../layout'
import { IconText, Pill } from '../ui'
import { exerciseTopics } from './lifeDisplay'

const COVER_HEIGHT = 154

/** One exercise in the list; the whole card opens it. */
export function ExerciseCard({ exercise }: { exercise: LifeScienceExerciseSummary }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const topic = exerciseTopics[exercise.topic]
  const kind = t(exerciseKindKey(exercise.kind))
  const facts = exercise.durationMinutes === null ? kind : `${kind} · ${durationLabel(exercise.durationMinutes, lang, t)}`

  return (
    <CoverCard label={exercise.name} onPress={() => router.push(`${LIFE_EXERCISES_PATH}/${exercise.slug}` as Href)} cover={exercise.coverImage} coverHeight={COVER_HEIGHT}>
      <View style={styles.top}>
        <Pill label={t(topic.labelKey)} tone={topic.tone} />
        <Text style={text.small}>
          {ageRangeLabel(exercise.ageRange, t)} · {difficultyView(exercise.difficulty, t).label}
        </Text>
      </View>
      <Text style={text.heading}>{exercise.name}</Text>
      <Text style={text.body} numberOfLines={2}>
        {exercise.task}
      </Text>
      <IconText icon="suggestion" text={facts} style={text.small} />
    </CoverCard>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
})
