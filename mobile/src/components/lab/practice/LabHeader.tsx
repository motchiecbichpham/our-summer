import { type ComponentRef, type Ref } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'
import { Button, IconButton, IconText } from '../../ui'
import { HEADER_MAX_FONT_SCALE, headerFit } from './headerFit'

const BAR_WIDTH = 72

type LabHeaderProps = {
  name: string
  ticked: number
  total: number
  seconds: number
  estimatedMinutes: number
  onExit: () => void
  onSteps: () => void
  onSafety: () => void
  /** The buttons that open a popup: the screen reader returns to them. */
  stepsRef: Ref<ComponentRef<typeof View>>
  safetyRef: Ref<ComponentRef<typeof View>>
  coachEnabled: boolean
  onToggleCoach: () => void
  /** Shown while there is a bench to reset; opens "Start again?". */
  onReset: (() => void) | null
  /** A What if run: its banner and Stop, in place of the timer, Start over and the coach toggle. */
  whatIf: { label: string; removed: string[]; onStop: () => void } | null
}

/** The lab's fixed header (docs/specs/mobile-lab-landscape.md, 4): back, the experiment, progress, the timer and the tools. */
export function LabHeader(props: LabHeaderProps) {
  const { t } = useI18n()
  const { width, fontScale } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const { ticked, total, whatIf } = props
  const fit = headerFit(width - insets.left - insets.right, fontScale)
  const progress = t('labPractice.progress', { n: ticked, total })
  return (
    <View style={styles.bar} testID="lab-bar">
      <IconButton icon="back" role="link" accessibilityLabel={t('sim.exitShort')} onPress={props.onExit} />
      <Text role="heading" numberOfLines={1} maxFontSizeMultiplier={HEADER_MAX_FONT_SCALE} style={styles.title}>
        {props.name}
      </Text>
      <View role="progressbar" accessible accessibilityLabel={t('labPractice.progressLabel')} accessibilityValue={{ min: 0, max: total, now: ticked, text: progress }} style={styles.progress}>
        {fit.bar ? (
          <View style={styles.track}>
            <View style={[styles.fill, { flex: ticked }]} />
            <View style={{ flex: total - ticked }} />
          </View>
        ) : null}
        <Text numberOfLines={1} maxFontSizeMultiplier={HEADER_MAX_FONT_SCALE} style={styles.text}>
          {progress}
        </Text>
      </View>
      {whatIf ? <WhatIfBanner label={whatIf.label} removed={whatIf.removed} /> : <LabTimer seconds={props.seconds} estimatedMinutes={fit.estimate ? props.estimatedMinutes : null} />}
      <View style={styles.tools}>
        <IconButton ref={props.stepsRef} icon="steps" accessibilityLabel={t('labPractice.steps')} onPress={props.onSteps} />
        <IconButton ref={props.safetyRef} icon="safety" accessibilityLabel={t('labPractice.safety')} onPress={props.onSafety} />
        {props.onReset && !whatIf ? <IconButton icon="reset" accessibilityLabel={t('labPractice.reset')} onPress={props.onReset} /> : null}
        {whatIf ? (
          <Button label={t('learn.stop')} variant="ghost" compact onPress={whatIf.onStop} />
        ) : (
          <IconButton
            icon={props.coachEnabled ? 'switchOn' : 'switchOff'}
            accessibilityLabel={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
            onPress={props.onToggleCoach}
          />
        )}
      </View>
    </View>
  )
}

function LabTimer({ seconds, estimatedMinutes }: { seconds: number; estimatedMinutes: number | null }) {
  const { t } = useI18n()
  const time = formatDuration(seconds)
  const text = estimatedMinutes === null ? time : `${time} / ${t('sim.estimate', { n: estimatedMinutes })}`
  return (
    <View role="timer" accessible accessibilityLabel={`${t('labPractice.timerLabel')}: ${time}`}>
      <IconText icon="timer" text={text} maxFontSizeMultiplier={HEADER_MAX_FONT_SCALE} style={styles.text} />
    </View>
  )
}

function WhatIfBanner({ label, removed }: { label: string; removed: string[] }) {
  const { t } = useI18n()
  return (
    <View accessibilityLiveRegion="polite" style={styles.banner}>
      <Text numberOfLines={1} maxFontSizeMultiplier={HEADER_MAX_FONT_SCALE} style={styles.bannerTitle}>
        {t('learn.whatIfBanner', { label })}
      </Text>
      {removed.length > 0 ? (
        <Text numberOfLines={1} maxFontSizeMultiplier={HEADER_MAX_FONT_SCALE} style={styles.bannerText}>
          {t('learn.notInWhatIf', { name: removed.join(', ') })}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    height: MIN_TOUCH_TARGET,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.line,
    backgroundColor: tokens.color.bg,
  },
  title: { flexShrink: 1, fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  progress: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  track: { flexDirection: 'row', width: BAR_WIDTH, height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.success },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  // The buttons never shrink: the name and the banner give way.
  tools: { flexDirection: 'row', flexShrink: 0, marginLeft: 'auto' },
  banner: { flexShrink: 1 },
  bannerTitle: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.ink },
  bannerText: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color['ink-2'] },
})
