import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiRules, type AiTrainActivity } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { Grid, Section } from '../../layout'
import { Button, Icon, ProgressBar } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'

const EXAMPLE_COLUMNS = 3
const RESULT_COLUMNS = 2
const BADGE_ICON = 14
const METER_HEIGHT = 8
const FULL = 100

/**
 * Train (lessons 3, 4, 5): choose the examples the machine learns from, then "Test it". Each test item gets the
 * machine's label and how sure it is, in text and as a bar, and the score counts the right labels (FR-4).
 */
export function TrainBoard({ activity, state, onChange, readOnly }: BoardProps<AiTrainActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const classOf = (id: string | null) => activity.classes.find((c) => c.id === id)
  const lastTest = state.tests[state.tests.length - 1] ?? null
  const results = lastTest ? aiRules.testResults(lastTest, activity) : []
  const score = results.filter((r) => r.correct).length

  return (
    <View style={board.area}>
      <Section title={t('ai.train.examples')} action={<Text style={text.strong}>{t('ai.train.count', { n: state.training.length, total: activity.examples.length })}</Text>}>
        <Text style={board.hint}>{t('ai.train.hint')}</Text>
        <Grid columns={EXAMPLE_COLUMNS}>
          {activity.examples.map((e) => {
            const chosen = state.training.includes(e.id)
            const answer = classOf(e.answer)
            return (
              <Pressable
                key={e.id}
                role="checkbox"
                accessibilityLabel={e.label}
                accessibilityHint={answer?.label}
                accessibilityState={{ checked: chosen, disabled: readOnly }}
                disabled={readOnly}
                onPress={() => report(aiBoard.toggleExample(state, e.id))}
                style={[board.tile, styles.example, chosen ? board.picked : null]}
              >
                <Text style={board.emoji} aria-hidden>
                  {e.emoji}
                </Text>
                <Text style={styles.name}>{e.label}</Text>
                <Text style={styles.answer}>
                  {answer?.emoji} {answer?.label}
                </Text>
                {chosen ? (
                  <View style={styles.badge}>
                    <Icon name="check" size={BADGE_ICON} color={tokens.color.surface} />
                  </View>
                ) : null}
              </Pressable>
            )
          })}
        </Grid>
        {readOnly ? null : (
          <>
            <Button label={t('ai.train.test')} onPress={() => report(aiBoard.testNow(state))} disabled={state.training.length === 0} />
            {state.training.length === 0 ? <Text style={board.hint}>{t('ai.train.needOne')}</Text> : null}
          </>
        )}
      </Section>

      <Section title={t('ai.train.results')}>
        {lastTest ? (
          <Text style={board.strong}>{t('ai.train.score', { n: score, total: activity.tests.length, target: activity.target })}</Text>
        ) : (
          <Text style={board.empty}>{t('ai.train.notTested')}</Text>
        )}
        {lastTest ? (
          <Grid columns={RESULT_COLUMNS}>
            {activity.tests.map((item) => {
              const r = results.find((x) => x.id === item.id)
              const right = !!r?.correct
              const says = t('ai.train.says', { label: classOf(r?.label ?? null)?.label ?? '?', n: r?.confidence ?? 0 })
              return (
                <View key={item.id} accessible accessibilityLabel={`${item.label}. ${says}. ${t(right ? 'ai.right' : 'ai.wrong')}`} style={[board.tile, styles.example, right ? board.right : board.wrong]}>
                  <Text style={board.emoji}>{item.emoji}</Text>
                  <Text style={styles.name}>
                    {right ? '✓' : '✕'} {item.label}
                  </Text>
                  <Text style={styles.says}>{says}</Text>
                  <ProgressBar ratio={(r?.confidence ?? 0) / FULL} color={right ? 'green' : 'coral'} track="surface" height={METER_HEIGHT} style={styles.meter} />
                </View>
              )
            })}
          </Grid>
        ) : null}
      </Section>
    </View>
  )
}

const styles = StyleSheet.create({
  example: { flexGrow: 1, flexDirection: 'column', justifyContent: 'center', gap: 2, paddingHorizontal: tokens.space[2] },
  name: { ...text.smallStrong, textAlign: 'center' },
  answer: { ...text.small, textAlign: 'center' },
  says: { ...text.small, color: tokens.color.ink, textAlign: 'center' },
  meter: { alignSelf: 'stretch', marginTop: tokens.space[1] },
  badge: { position: 'absolute', top: -8, right: -6, padding: tokens.space[1], borderRadius: tokens.radius.tile, backgroundColor: tokens.color['green-ink'] },
})
