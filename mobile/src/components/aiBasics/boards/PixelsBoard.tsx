import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, type AiPixelsActivity } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'

const rowsOf = (grid: string, width: number, height: number) =>
  Array.from({ length: height }, (_, r) => grid.slice(r * width, (r + 1) * width))

/** Pixels (lesson 6): tap cells to paint the picture; the number grid below shows the same picture as 0 and 1. */
export function PixelsBoard({ activity, state, onChange, readOnly }: BoardProps<AiPixelsActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const { width, height } = activity
  const rows = rowsOf(state.grid, width, height)
  const target = rowsOf(activity.target, width, height)
  const lastCheck = state.checks[state.checks.length - 1] ?? null
  const wrongCells = lastCheck ? [...lastCheck].filter((c, i) => c !== activity.target[i]).length : 0

  return (
    <View style={board.area}>
      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.px.target')}
        </Text>
        <View role="img" accessibilityLabel={t('ai.px.targetLabel')} style={styles.mini}>
          {target.map((row, r) => (
            <View key={r} style={styles.row}>
              {[...row].map((c, i) => (
                <View key={i} style={[styles.dot, c === '1' ? styles.on : null]} />
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.px.paint')}
        </Text>
        <ScrollView horizontal style={styles.bleed} contentContainerStyle={styles.fill}>
          <View style={styles.grid}>
            {rows.map((row, r) => (
              <View key={r} style={styles.row}>
                {[...row].map((c, col) => (
                  <Pressable
                    key={col}
                    role="checkbox"
                    accessibilityLabel={t('ai.px.cell', { row: r + 1, col: col + 1 })}
                    accessibilityState={{ checked: c === '1', disabled: readOnly }}
                    disabled={readOnly}
                    onPress={() => report(aiBoard.flipCell(state, r * width + col))}
                    style={[styles.cell, c === '1' ? styles.on : null]}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
        {readOnly ? null : <Button label={t('ai.px.check')} onPress={() => report(aiBoard.checkNow(state))} />}
        {lastCheck ? (
          <Text accessibilityLiveRegion="polite" style={wrongCells === 0 ? board.strong : board.wrongText}>
            {wrongCells === 0 ? `✓ ${t('ai.px.match')}` : `✕ ${t('ai.px.wrongCells', { n: wrongCells })}`}
          </Text>
        ) : null}
      </View>

      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.px.numbers')}
        </Text>
        {rows.map((row, r) => (
          <Text key={r} style={styles.numbers} accessibilityLabel={row === target[r] ? `${[...row].join(' ')}, ${t('ai.px.rowRight')}` : undefined}>
            {[...row].join(' ')}
            {row === target[r] ? '  ✓' : ''}
          </Text>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  mini: { alignSelf: 'flex-start', gap: StyleSheet.hairlineWidth },
  // The work area fills the screen on a phone (spec 4, "Under 640px"): the grid runs edge to edge over the screen's
  // padding, so 8 cells on a 360 dp phone are 45 dp each. A wider grid scrolls sideways rather than shrink its cells.
  bleed: { marginHorizontal: -tokens.space[4] },
  fill: { flexGrow: 1 },
  grid: { flexGrow: 1, borderWidth: 1, borderColor: tokens.color['line-strong'] },
  row: { flexDirection: 'row' },
  cell: { flex: 1, aspectRatio: 1, minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET, borderWidth: StyleSheet.hairlineWidth, borderColor: tokens.color.line, backgroundColor: tokens.color.raised },
  dot: { width: tokens.space[2], height: tokens.space[2], marginRight: StyleSheet.hairlineWidth, backgroundColor: tokens.color['bg-2'] },
  on: { backgroundColor: tokens.color.ink },
  numbers: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
