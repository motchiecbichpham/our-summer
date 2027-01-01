import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { aiLessonPath, aiModes, type AiLessonSummary } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { COVER_CARD_HEIGHT, CoverCard } from '../layout'
import { Icon, Pill, TONES } from '../ui'
import { modeViews } from './aiDisplay'

const ICON_SIZE = 52

/** One AI lesson in a two-column grid: AiLessonCard's words and icon, standing up like the other sections' cards. */
export function AiLessonTile({ lesson }: { lesson: AiLessonSummary }) {
  const { t } = useI18n()
  const router = useRouter()
  const { icon, tone } = modeViews[lesson.mode]
  return (
    <CoverCard
      label={lesson.title}
      onPress={() => router.push(aiLessonPath(lesson.slug) as Href)}
      coverHeight={COVER_CARD_HEIGHT}
      cover={
        <View aria-hidden style={[styles.art, { backgroundColor: tokens.color[TONES[tone].soft] }]}>
          <Icon name={icon} size={ICON_SIZE} color={tokens.color[TONES[tone].ink]} />
        </View>
      }
    >
      <Text style={styles.number}>{t('ai.list.lessonN', { n: lesson.number })}</Text>
      <Text style={text.cardTitle}>{lesson.title}</Text>
      <Text style={text.small}>{t('cases.minutes', { n: lesson.minutes })}</Text>
      <View style={styles.mode}>
        <Pill label={t(aiModes[lesson.mode].labelKey)} tone={tone} />
      </View>
    </CoverCard>
  )
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  number: { ...text.smallStrong, color: tokens.color.muted },
  mode: { marginTop: 'auto', paddingTop: tokens.space[1] },
})
