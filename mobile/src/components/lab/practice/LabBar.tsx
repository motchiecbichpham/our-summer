import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

type LabBarProps = {
  name: string
  ticked: number
  total: number
  seconds: number
  estimatedMinutes: number
  /** Three mistakes and something still wrong, with Pin off: point at the steps. */
  nudgeSteps: boolean
  onExit: () => void
  onSteps: () => void
  onSafety: () => void
  coachEnabled: boolean
  onToggleCoach: () => void
  /** Shown while there is a bench to reset; opens "Start again?". */
  onReset: (() => void) | null
  /** A What if run: its banner and Stop, in place of the timer, Reset and the coach toggle. */
  whatIf: { label: string; removed: string[]; onStop: () => void } | null
}

/** The web's LabBar: exit, the experiment, step progress, the timer, Steps, Safety, Start over and Pin's switch. */
export function LabBar(props: LabBarProps) {
  const { t } = useI18n()
  const { ticked, total, whatIf } = props
  const progress = t('labPractice.progress', { n: ticked, total })
  const time = formatDuration(props.seconds)
  return (
    <View style={styles.bar} testID="lab-bar">
      <Text role="heading" numberOfLines={1} style={styles.title}>
        {props.name}
      </Text>
      <View role="progressbar" accessibilityLabel={t('labPractice.progressLabel')} accessibilityValue={{ min: 0, max: total, now: ticked, text: progress }} style={styles.progress}>
        <View style={styles.track}>
          <View style={[styles.fill, { flex: ticked }]} />
          <View style={{ flex: total - ticked }} />
        </View>
      </View>
      <View style={styles.facts}>
        <Text style={styles.text}>{progress}</Text>
        {whatIf ? null : (
          <Text role="timer" accessibilityLabel={`${t('labPractice.timerLabel')}: ${time}`} style={styles.text}>
            ⏱ {time} / {t('sim.estimate', { n: props.estimatedMinutes })}
          </Text>
        )}
      </View>
      {whatIf ? (
        <View accessibilityLiveRegion="polite">
          <Text style={styles.strong}>{t('learn.whatIfBanner', { label: whatIf.label })}</Text>
          {whatIf.removed.length > 0 ? <Text style={styles.text}>{t('learn.notInWhatIf', { name: whatIf.removed.join(', ') })}</Text> : null}
        </View>
      ) : null}
      {props.nudgeSteps ? <Text style={styles.nudge}>{t('labPractice.stuck')}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tools}>
        <Tool label={t('sim.exit')} name={t('sim.exitShort')} onPress={props.onExit} role="link" />
        <Tool label={`☰ ${t('labPractice.steps')}`} name={t('labPractice.steps')} onPress={props.onSteps} />
        <Tool label={`⚠ ${t('labPractice.safety')}`} name={t('labPractice.safety')} onPress={props.onSafety} />
        {props.onReset && !whatIf ? <Tool label={`↺ ${t('labPractice.reset')}`} name={t('labPractice.reset')} onPress={props.onReset} /> : null}
        {whatIf ? (
          <Tool label={t('learn.stop')} name={t('learn.stop')} onPress={whatIf.onStop} />
        ) : (
          <Tool
            label={`${props.coachEnabled ? '●' : '○'} ${t('coach.setting')}`}
            name={props.coachEnabled ? t('coach.settingOn') : t('coach.settingOff')}
            onPress={props.onToggleCoach}
          />
        )}
      </ScrollView>
    </View>
  )
}

function Tool({ label, name, onPress, role = 'button' }: { label: string; name: string; onPress: () => void; role?: 'button' | 'link' }) {
  return (
    <Pressable role={role} accessibilityLabel={name} onPress={onPress} style={styles.tool}>
      <Text style={styles.strong}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: { gap: tokens.space[1] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  facts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: tokens.space[3] },
  tools: { gap: tokens.space[4] },
  tool: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  nudge: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.danger },
  progress: { gap: tokens.space[1] },
  track: { flexDirection: 'row', height: tokens.space[2], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  fill: { backgroundColor: tokens.color.success },
})
