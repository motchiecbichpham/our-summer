import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { IconButton, IconText } from '../../ui'

type PlayBarProps = {
  done: number
  total: number
  seconds: number
  minutes: number
  /** Shown while playing. */
  onReset: (() => void) | null
}

/** The mission bar, under the screen's header: how far, the active time and "Start again". */
export function PlayBar({ done, total, seconds, minutes, onReset }: PlayBarProps) {
  const { t } = useI18n()
  const progressText = t('ai.play.progress', { n: done, total })
  const time = formatDuration(seconds)
  return (
    <View style={styles.bar}>
      <View role="progressbar" accessibilityLabel={t('ai.play.progressLabel')} accessibilityValue={{ min: 0, max: total, now: done, text: progressText }} style={styles.progress}>
        <Text style={styles.text}>{progressText}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { flex: done }]} />
          <View style={{ flex: total - done }} />
        </View>
      </View>
      <View role="timer" accessible accessibilityLabel={`${t('ai.play.timerLabel')}: ${time}`}>
        <IconText icon="timer" text={`${time} / ${t('sim.estimate', { n: minutes })}`} style={styles.text} />
      </View>
      {onReset ? <IconButton icon="reset" accessibilityLabel={t('ai.play.reset')} onPress={onReset} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3], paddingBottom: tokens.space[2], borderBottomWidth: 1, borderBottomColor: tokens.color.line },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  progress: { flex: 1, gap: tokens.space[1] },
  track: { flexDirection: 'row', height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.success },
})
