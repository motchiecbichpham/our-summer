import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../navigation/paths'
import { type ExperimentSummary, type MessageKey, type PracticeItem } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { difficultyView } from '../data/factDisplay'
import { COVER_CARD_HEIGHT, CoverCard } from '../layout'
import { Pill, type IconName, type Tone } from '../ui'
import { topics } from './labDisplay'

type Status = PracticeItem['status']
const STATUS: Record<Status, { icon: IconName; tone: Tone; labelKey: MessageKey }> = {
  in_progress: { icon: 'timer', tone: 'sky', labelKey: 'practiceList.statusInProgress' },
  finished: { icon: 'check', tone: 'green', labelKey: 'practiceList.statusFinished' },
}

/** One experiment in a two-column list; the whole card opens it. With the student's `status` (My labs), that shows in place of the difficulty. */
export function ExperimentCard({ experiment, status }: { experiment: ExperimentSummary; status?: Status }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const stepsKey = new Intl.PluralRules(lang).select(experiment.stepCount) === 'one' ? 'lab.steps_one' : 'lab.steps_other'

  return (
    <CoverCard
      label={status ? `${experiment.name}, ${t(STATUS[status].labelKey)}` : experiment.name}
      onPress={() => router.push(`${CHEMISTRY_LAB_PATH}/${experiment.slug}` as Href)}
      cover={experiment.coverImage}
      coverHeight={COVER_CARD_HEIGHT}
    >
      <Text style={styles.topic}>{t(topics[experiment.topic].labelKey)}</Text>
      <Text style={text.cardTitle}>{experiment.name}</Text>
      <Text style={text.small}>
        {t(stepsKey, { count: experiment.stepCount })} · {t('cases.minutes', { n: experiment.estimatedMinutes })}
      </Text>
      <View style={styles.status}>
        {status ? (
          <Pill testID={`practice-status-${status}`} icon={STATUS[status].icon} tone={STATUS[status].tone} label={t(STATUS[status].labelKey)} />
        ) : (
          <Pill {...difficultyView(experiment.difficulty, t)} />
        )}
      </View>
    </CoverCard>
  )
}

const styles = StyleSheet.create({
  topic: { ...text.smallStrong, color: tokens.color.muted },
  status: { marginTop: 'auto', paddingTop: tokens.space[1] },
})
