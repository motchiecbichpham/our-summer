import { Pressable, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiRules, type AiSequenceActivity } from '../../../shared'
import { Button } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'

/** Sequence (lesson 2): put step cards in order and "Run". The robot plays them literally and stops at a broken one. */
export function SequenceBoard({ activity, state, onChange, readOnly }: BoardProps<AiSequenceActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const label = (id: string) => activity.steps.find((s) => s.id === id)?.label ?? id
  const free = activity.steps.filter((s) => !state.program.includes(s.id))
  const lastRun = state.runs[state.runs.length - 1] ?? null
  const run = lastRun ? aiRules.runProgram(lastRun, activity) : null

  return (
    <View style={board.area}>
      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.seq.steps')}
        </Text>
        {free.length === 0 ? <Text style={board.empty}>{t('ai.seq.allUsed')}</Text> : null}
        <View style={board.row}>
          {free.map((s) => (
            <Pressable
              key={s.id}
              role="button"
              accessibilityLabel={s.label}
              accessibilityState={{ disabled: readOnly }}
              disabled={readOnly}
              onPress={() => report(aiBoard.addStep(state, s.id))}
              style={board.tile}
            >
              <Text style={board.label}>+ {s.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.seq.program')}
        </Text>
        {state.program.length === 0 ? <Text style={board.empty}>{t('ai.seq.empty')}</Text> : null}
        {state.program.map((id, i) => (
          <View key={id} style={[board.tile, board.spread]}>
            <Text style={board.label}>
              {i + 1}. {label(id)}
            </Text>
            {readOnly ? null : (
              <View style={board.row}>
                <Tool text="↑" label={t('ai.seq.up', { step: label(id) })} disabled={i === 0} onPress={() => report(aiBoard.moveStep(state, i, -1))} />
                <Tool text="↓" label={t('ai.seq.down', { step: label(id) })} disabled={i === state.program.length - 1} onPress={() => report(aiBoard.moveStep(state, i, 1))} />
                <Tool text="✕" label={t('ai.seq.remove', { step: label(id) })} onPress={() => report(aiBoard.removeStep(state, i))} />
              </View>
            )}
          </View>
        ))}
        {readOnly ? null : <Button label={t('ai.seq.run')} onPress={() => report(aiBoard.runNow(state))} disabled={state.program.length === 0} />}
      </View>

      <View style={board.section} accessibilityLiveRegion="polite">
        <Text role="heading" style={board.title}>
          🤖 {t('ai.seq.robot')}
        </Text>
        {!lastRun || !run ? <Text style={board.empty}>{t('ai.seq.notRun')}</Text> : null}
        {lastRun && run ? (
          <>
            {lastRun.slice(0, run.played).map((id) => (
              <Text key={id} style={board.text}>
                ✓ {label(id)}
              </Text>
            ))}
            {run.stoppedAt ? <Text style={board.wrongText}>✕ {label(run.stoppedAt)}</Text> : null}
            <Text style={run.ok ? board.strong : board.wrongText}>“{run.message}”</Text>
          </>
        ) : null}
      </View>
    </View>
  )
}

type ToolProps = { text: string; label: string; disabled?: boolean; onPress: () => void }

function Tool({ text, label, disabled = false, onPress }: ToolProps) {
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[board.tile, disabled ? board.disabled : null]}
    >
      <Text style={board.strong} aria-hidden>
        {text}
      </Text>
    </Pressable>
  )
}
