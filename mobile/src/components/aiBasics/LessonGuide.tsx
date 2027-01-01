import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

/** What the student learns, and what there is to do: read before the activity, on the lesson page and its intro. */
export function LessonGuide({ goal, task }: { goal: string; task: string }) {
  const { t } = useI18n()
  return (
    <View style={styles.guide}>
      <Line label={t('ai.guide.learn')} value={goal} />
      <Line label={t('ai.guide.task')} value={task} />
    </View>
  )
}

/** A labelled line; on the work area it keeps the task in sight. */
export function Line({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  guide: { gap: tokens.space[3] },
  label: { ...text.smallStrong, color: tokens.color['purple-ink'] },
  value: { ...text.body, color: tokens.color.ink },
})
