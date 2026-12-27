import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type WeeklyStars } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { chartTopMinutes, DAY_KEYS, dayRatio, highlightedDay, localDate, minutesText, type Week } from './weekDisplay'

/** The bars' full height. */
const PLOT_HEIGHT = 120
/** A day with no time still shows where its bar stands. */
const FLAT_BAR = 3
const BUBBLE_HEIGHT = 26
const DAY_LABEL_HEIGHT = 20
/** "120 m" in the smallest type; the 7 days share the rest, 44 pt each on a 375 pt phone. */
const AXIS_WIDTH = 34
const BAR_WIDTH = '56%'
/** The days and the scale sit in fixed widths: larger system text would cut them off on a small phone. */
const MAX_FONT_SCALE = 1.1

/** Study time per day, Monday to Sunday. The selected day has an outlined bar and its minutes in a bubble. */
export function StudyChart({ data, week }: { data: WeeklyStars; week: Week }) {
  const { t } = useI18n()
  const [tapped, setTapped] = useState<number | null>(null)
  const selected = tapped ?? highlightedDay(data.days, week, localDate(new Date()))
  const top = chartTopMinutes(data.days)
  return (
    <View style={styles.box}>
      <Text role="heading" style={styles.title}>
        {t('progress.studyTime')}
      </Text>
      <View style={styles.chart}>
        <View style={styles.plot}>
          <View style={[styles.gridLine, { top: BUBBLE_HEIGHT }]} />
          <View style={[styles.gridLine, { top: BUBBLE_HEIGHT + PLOT_HEIGHT / 2 }]} />
          <View style={[styles.gridLine, { top: BUBBLE_HEIGHT + PLOT_HEIGHT }]} />
          {data.days.map((day, i) => (
            <DayBar key={day.date} index={i} seconds={day.seconds} ratio={dayRatio(day, top)} selected={i === selected} onPress={() => setTapped(i)} />
          ))}
        </View>
        <View aria-hidden style={styles.axis}>
          {[top, top / 2, 0].map((minutes) => (
            <Text key={minutes} maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={1} style={styles.small}>
              {t('progress.axis', { n: minutes })}
            </Text>
          ))}
        </View>
      </View>
      {data.studySeconds === 0 ? <Text style={styles.empty}>{t(week === 'this' ? 'progress.emptyThis' : 'progress.emptyLast')}</Text> : null}
    </View>
  )
}

type DayBarProps = { index: number; seconds: number; ratio: number; selected: boolean; onPress: () => void }

/** One day: the whole column is the touch target. */
function DayBar({ index, seconds, ratio, selected, onPress }: DayBarProps) {
  const { t } = useI18n()
  const day = DAY_KEYS[index]
  if (!day) return null
  const minutes = minutesText(seconds)
  const label = t(minutes === '1' ? 'progress.dayMinute' : 'progress.dayMinutes', { day: t(day.long), n: minutes })
  return (
    <Pressable role="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={styles.day}>
      <View style={styles.column}>
        {selected ? (
          <View testID="day-bubble" style={[styles.bubble, index === DAY_KEYS.length - 1 ? styles.bubbleLast : null]}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={1} style={styles.bubbleText}>
              {`${minutes} ${t('progress.min')}`}
            </Text>
          </View>
        ) : null}
        <View style={[styles.bar, { height: Math.max(FLAT_BAR, ratio * PLOT_HEIGHT) }, selected ? styles.barSelected : null]} />
      </View>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={1} style={[styles.dayLabel, selected ? styles.dayLabelSelected : null]}>
        {t(day.short)}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  chart: { flexDirection: 'row' },
  plot: { flex: 1, flexDirection: 'row' },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: tokens.color.line },
  day: { flex: 1 },
  column: { height: BUBBLE_HEIGHT + PLOT_HEIGHT, alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: BAR_WIDTH,
    borderTopLeftRadius: tokens.space[1],
    borderTopRightRadius: tokens.space[1],
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: tokens.color['muted-2'],
    backgroundColor: tokens.color.green,
  },
  barSelected: { borderWidth: 2, borderBottomWidth: 0, borderColor: tokens.color.ink, backgroundColor: tokens.color['green-2'] },
  // Wider than its column ("120 min"): it keeps its own width, centred over the bar.
  bubble: {
    height: BUBBLE_HEIGHT - tokens.space[1],
    marginBottom: tokens.space[1],
    marginHorizontal: -tokens.space[6],
    paddingHorizontal: tokens.space[1],
    justifyContent: 'center',
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.ink,
  },
  // Sunday's grows to the left only, off the scale beside it.
  bubbleLast: { alignSelf: 'flex-end', marginRight: 0 },
  bubbleText: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.raised },
  dayLabel: { height: DAY_LABEL_HEIGHT, paddingTop: tokens.space[1], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: tokens.font.xs, color: tokens.color.muted },
  dayLabelSelected: { fontFamily: fontFamily.extraBold, color: tokens.color.ink },
  axis: { width: AXIS_WIDTH, height: PLOT_HEIGHT + tokens.space[4], marginTop: BUBBLE_HEIGHT - tokens.space[2], justifyContent: 'space-between', alignItems: 'flex-end' },
  small: { fontFamily: fontFamily.regular, fontSize: tokens.font.xs, color: tokens.color.muted },
  empty: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
