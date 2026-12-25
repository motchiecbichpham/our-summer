import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'
import { IconText } from '../../ui'

type PlayBarProps = {
  title: string
  done: number
  total: number
  seconds: number
  minutes: number
  onExit: () => void
  /** Shown while playing. */
  onReset: (() => void) | null
}

/** The mission bar: exit, the lesson, how far, the active time and "Start again". */
export function PlayBar({ title, done, total, seconds, minutes, onExit, onReset }: PlayBarProps) {
  const { t } = useI18n()
  const progressText = t('ai.play.progress', { n: done, total })
  const time = formatDuration(seconds)
  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <Pressable role="link" accessibilityLabel={t('sim.exitShort')} onPress={onExit} style={styles.tool}>
          <IconText text={t('sim.exit')} style={styles.strong} />
        </Pressable>
        {onReset ? (
          <Pressable role="button" accessibilityLabel={t('ai.play.reset')} onPress={onReset} style={styles.tool}>
            <IconText icon="reset" text={t('ai.play.reset')} style={styles.strong} />
          </Pressable>
        ) : null}
      </View>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      <View style={styles.row}>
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
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { gap: tokens.space[2], paddingBottom: tokens.space[2], borderBottomWidth: 1, borderBottomColor: tokens.color.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[3] },
  tool: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  progress: { flex: 1, gap: tokens.space[1] },
  track: { flexDirection: 'row', height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.success },
})
