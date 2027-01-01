import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { formatDuration } from '../../shared'
import { centred, text } from '../../theme/text'
import { tokens, type ColorName } from '../../theme/tokens'
import { Chip, IconButton, ProgressBar } from '../ui'

/** The top's texts stop growing here with the system text size, so its buttons stay on screen. */
const MAX_FONT_SCALE = 1.3
const BAR_HEIGHT = 14

export type PlayProgress = { done: number; total: number; label: string; text: string }

type PlayTopProps = {
  title: string
  onBack: () => void
  backLabel: string
  timer: { seconds: number; label: string } | null
  progress: PlayProgress
  /** One piece per step, the current one in yellow (the lab); otherwise one bar. */
  steps?: boolean
  /** In the timer's place (a What if's Stop). */
  action?: ReactNode
  /** Under the progress. */
  children?: ReactNode
}

/** The top of an activity (the lab, an AI lesson), over its scene: leave, its name, the time, how far. */
export function PlayTop({ title, onBack, backLabel, timer, progress, steps = false, action, children }: PlayTopProps) {
  const time = timer ? formatDuration(timer.seconds) : ''
  return (
    <View testID="play-top" style={styles.box}>
      <View style={styles.row}>
        <IconButton raised icon="remove" role="link" accessibilityLabel={backLabel} onPress={onBack} />
        <Text role="heading" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title}>
          {title}
        </Text>
        {timer ? (
          <View role="timer" accessible accessibilityLabel={`${timer.label}: ${time}`}>
            <Chip icon="timer" label={time} />
          </View>
        ) : null}
        {action}
      </View>
      <View style={styles.row}>
        {steps ? <Steps {...progress} /> : <ProgressBar ratio={progress.done / progress.total} track="surface" height={BAR_HEIGHT} style={styles.grow} a11y={{ label: progress.label, max: progress.total, now: progress.done, text: progress.text }} />}
        <Text numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.text}>
          {progress.text}
        </Text>
      </View>
      {children}
    </View>
  )
}

const stepColor = (index: number, done: number): ColorName => (index < done ? 'green' : index === done ? 'sun' : 'surface')

function Steps({ done, total, label, text: value }: PlayProgress) {
  return (
    <View role="progressbar" accessible accessibilityLabel={label} accessibilityValue={{ min: 0, max: total, now: done, text: value }} style={[styles.steps, styles.grow]}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} testID="play-step" style={[styles.step, { backgroundColor: tokens.color[stepColor(i, done)] }]} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3], paddingHorizontal: tokens.space[5], paddingTop: tokens.space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  title: { ...centred(text.lead), flex: 1, color: tokens.color.surface },
  grow: { flex: 1 },
  steps: { flexDirection: 'row', gap: 6 },
  step: { flex: 1, height: BAR_HEIGHT, borderRadius: BAR_HEIGHT / 2 },
  text: { ...text.strong, color: tokens.color.surface },
})
