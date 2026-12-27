import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey, type WeeklyStars } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Card, Icon } from '../ui'
import { minutesText, type Week } from './weekDisplay'

const WEEKS: readonly Week[] = ['this', 'last']
const WEEK_LABELS: Record<Week, MessageKey> = { this: 'progress.thisWeek', last: 'progress.lastWeek' }
/** Three figures share a narrow card: beyond this, larger system text would cut them off. */
const MAX_FONT_SCALE = 1.2

type WeeklyOverviewProps = { data: WeeklyStars; week: Week; onSelect: (week: Week) => void }

/** The week in 3 figures, with the menu that chooses the week for the card and the chart. */
export function WeeklyOverview({ data, week, onSelect }: WeeklyOverviewProps) {
  const { t } = useI18n()
  const missions = data.missionsFinished === 1 ? 'progress.mission' : 'progress.missions'
  return (
    <Card testID="weekly-overview" style={styles.card}>
      <PeriodMenu week={week} onSelect={onSelect} />
      <View style={styles.figures}>
        <Figure label={t('progress.studyTime')} value={minutesText(data.studySeconds)} unit={t('progress.min')} />
        <Figure label={t('progress.earned')} value={String(data.starsEarned)} unit={t('progress.stars')} />
        <Figure label={t('progress.finished')} value={String(data.missionsFinished)} unit={t(missions)} />
      </View>
    </Card>
  )
}

function PeriodMenu({ week, onSelect }: Omit<WeeklyOverviewProps, 'data'>) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const choose = (choice: Week) => {
    onSelect(choice)
    setOpen(false)
  }
  return (
    <>
      <View style={styles.top}>
        <Text role="heading" style={styles.title}>
          {t('progress.overview')}
        </Text>
        <Pressable
          role="button"
          accessibilityLabel={t('progress.period', { week: t(WEEK_LABELS[week]) })}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={styles.period}
        >
          <Text style={styles.periodText}>{t(WEEK_LABELS[week])}</Text>
          <Icon name="menu" size={tokens.space[4]} />
        </Pressable>
      </View>
      {open ? (
        <View role="radiogroup" style={styles.options}>
          {WEEKS.map((choice) => (
            <Pressable
              key={choice}
              role="radio"
              accessibilityLabel={t(WEEK_LABELS[choice])}
              accessibilityState={{ checked: choice === week }}
              onPress={() => choose(choice)}
              style={styles.option}
            >
              <Text style={styles.periodText}>{t(WEEK_LABELS[choice])}</Text>
              {choice === week ? <Icon name="check" size={tokens.space[4]} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </>
  )
}

function Figure({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value} ${unit}`} style={styles.figure}>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
        {label}
      </Text>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
        {value}
      </Text>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
        {unit}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  top: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  title: { flex: 1, fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  period: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[1], minHeight: MIN_TOUCH_TARGET },
  periodText: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.ink },
  options: { borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color.ink, backgroundColor: tokens.color.raised },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: tokens.space[3],
  },
  figures: { flexDirection: 'row', alignItems: 'flex-end', gap: tokens.space[2] },
  figure: { flex: 1 },
  label: { fontFamily: fontFamily.medium, fontSize: tokens.font.sm, color: tokens.color['ink-2'] },
  value: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
})
