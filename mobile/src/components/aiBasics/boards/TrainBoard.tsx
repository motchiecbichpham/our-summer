import { Pressable, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiRules, type AiTrainActivity } from '../../../shared'
import { Button } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'
import { Meter } from './Meter'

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
      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.train.examples')}
        </Text>
        <Text style={board.strong}>{t('ai.train.count', { n: state.training.length, total: activity.examples.length })}</Text>
        <Text style={board.hint}>{t('ai.train.hint')}</Text>
        <View style={board.row}>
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
                style={[board.tile, chosen ? board.picked : null]}
              >
                <Text style={board.emoji} aria-hidden>
                  {e.emoji}
                </Text>
                <Text style={board.label}>
                  {e.label} · {answer?.emoji} {answer?.label}
                  {chosen ? ' ✓' : ''}
                </Text>
              </Pressable>
            )
          })}
        </View>
        {readOnly ? null : (
          <>
            <Button label={t('ai.train.test')} onPress={() => report(aiBoard.testNow(state))} disabled={state.training.length === 0} />
            {state.training.length === 0 ? <Text style={board.hint}>{t('ai.train.needOne')}</Text> : null}
          </>
        )}
      </View>

      <View style={board.section} accessibilityLiveRegion="polite">
        <Text role="heading" style={board.title}>
          {t('ai.train.results')}
        </Text>
        {lastTest ? (
          <Text style={board.strong}>{t('ai.train.score', { n: score, total: activity.tests.length, target: activity.target })}</Text>
        ) : (
          <Text style={board.empty}>{t('ai.train.notTested')}</Text>
        )}
        {lastTest
          ? activity.tests.map((item) => {
              const r = results.find((x) => x.id === item.id)
              const right = !!r?.correct
              const says = t('ai.train.says', { label: classOf(r?.label ?? null)?.label ?? '?', n: r?.confidence ?? 0 })
              return (
                <View key={item.id} style={[board.tile, board.stack, right ? board.right : board.wrong]}>
                  <Text style={board.label} accessibilityLabel={`${item.label}. ${says}. ${t(right ? 'ai.right' : 'ai.wrong')}`}>
                    {right ? '✓' : '✕'} {item.emoji} {item.label} · {says}
                  </Text>
                  <Meter percent={r?.confidence ?? 0} />
                </View>
              )
            })
          : null}
      </View>
    </View>
  )
}
