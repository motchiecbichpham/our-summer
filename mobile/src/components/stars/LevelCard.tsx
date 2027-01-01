import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { levelProgress, type StarSummary } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { Card, Pill } from '../ui'
import { StarBar } from './StarBar'

const BAR_HEIGHT = 16

/** The current level: its toy's name and line, the total, and the bar to the next toy. */
export function LevelCard({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const current = summary.levels.find((l) => l.level === summary.level)
  const progress = levelProgress(summary.total, summary.levels)
  return (
    <Card>
      <View style={styles.top}>
        <View style={styles.words}>
          <Text style={styles.level}>{t('achievements.level', { n: summary.level })}</Text>
          <Text role="heading" style={text.heading}>
            {current?.name ?? ''}
          </Text>
        </View>
        <Pill icon="star" label={t('stars.total', { n: summary.total })} tone="sun" />
      </View>
      {current ? <Text style={text.body}>{current.tagline}</Text> : null}
      {progress ? (
        <>
          <StarBar bar={progress.bar} min={progress.next.minStars - progress.bar.max} name={progress.next.name} height={BAR_HEIGHT} />
          <Text style={text.strong}>{t('progress.toWake', { n: progress.toGo, name: progress.next.name })}</Text>
        </>
      ) : (
        <Text style={text.strong}>{t('stars.awake')}</Text>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
  words: { flexShrink: 1 },
  level: { ...text.smallStrong, color: tokens.color['sky-ink'] },
})
