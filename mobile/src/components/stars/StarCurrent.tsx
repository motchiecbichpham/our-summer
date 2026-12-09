import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { levelProgress, type StarSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Card } from '../ui'
import { StarBar } from './StarBar'
import { ToyImage } from './ToyImage'

/** The current toy's size: the web's .star-current__toy on a small screen (stars.css). */
const CURRENT_TOY_SIZE = 128

/** The current level: its toy, name, line, the total and the bar within the level (the web's StarCurrent). */
export function StarCurrent({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const current = summary.levels.find((l) => l.level === summary.level)
  const progress = levelProgress(summary.total, summary.levels)
  return (
    <Card>
      {current ? <ToyImage url={current.imageUrl} size={CURRENT_TOY_SIZE} /> : null}
      <Text role="heading" style={styles.name}>
        {t('stars.levelName', { n: summary.level, name: current?.name ?? '' })}
      </Text>
      {current ? <Text style={styles.text}>{current.tagline}</Text> : null}
      <Text style={styles.total}>★ {t('stars.total', { n: summary.total })}</Text>
      {progress ? (
        <View style={styles.progress}>
          <StarBar bar={progress.bar} min={progress.next.minStars - progress.bar.max} name={progress.next.name} />
          <Text style={styles.text}>
            {t('stars.barLabel', { done: progress.bar.value, range: progress.bar.max, name: progress.next.name })}
          </Text>
          <Text style={styles.text}>{t('stars.toGo', { n: progress.toGo })}</Text>
        </View>
      ) : (
        <Text style={styles.total}>{t('stars.awake')}</Text>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  total: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  progress: { gap: tokens.space[1] },
})
