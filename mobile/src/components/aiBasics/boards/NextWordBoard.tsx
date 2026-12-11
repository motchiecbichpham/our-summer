import { Pressable, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, aiRules, type AiNextWordActivity } from '../../../shared'
import { Button } from '../../ui'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'
import { Meter } from './Meter'

/**
 * Next word (lesson 7): build each sentence one word at a time from the machine's 3 likeliest next words. The
 * "unlikely" sentence always takes the least likely one, to show what the machine never picks on its own.
 */
export function NextWordBoard({ activity, state, onChange, readOnly }: BoardProps<AiNextWordActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const text = (id: string) => activity.words.find((w) => w.id === id)?.text ?? id

  return (
    <View style={board.area}>
      {activity.sentences.map((sentence) => {
        const words = state.sentences.find((s) => s.sentence === sentence.id)?.words ?? []
        const last = words[words.length - 1] ?? sentence.start
        const complete = words.length >= sentence.length
        const least = aiRules.leastLikely(activity, last)
        return (
          <View key={sentence.id} testID={`sentence-${sentence.id}`} style={board.section}>
            <Text role="heading" style={board.title}>
              {t(sentence.kind === 'likely' ? 'ai.words.likely' : 'ai.words.unlikely')}
            </Text>
            <Text accessibilityLiveRegion="polite" style={board.strong}>
              {[sentence.start, ...words].map(text).join(' ')}
              {complete ? ' ✓' : ' ___'}
            </Text>
            {complete ? null : (
              <View accessibilityLabel={t('ai.words.options')} style={board.section}>
                {aiRules.nextWords(activity, last).map((option) => {
                  const allowed = sentence.kind === 'likely' || option.word === least
                  const percent = t('ai.words.percent', { n: option.percent })
                  const disabled = readOnly || !allowed
                  return (
                    <Pressable
                      key={option.word}
                      role="button"
                      accessibilityLabel={`${text(option.word)}, ${percent}`}
                      accessibilityState={{ disabled }}
                      disabled={disabled}
                      onPress={() => report(aiBoard.chooseWord(state, sentence.id, option.word))}
                      style={[board.tile, board.stack, disabled ? board.disabled : null]}
                    >
                      <View style={[board.row, board.spread]}>
                        <Text style={board.strong}>{text(option.word)}</Text>
                        <Text style={board.text}>{percent}</Text>
                      </View>
                      <Meter percent={option.percent} />
                    </Pressable>
                  )
                })}
              </View>
            )}
            {!readOnly && words.length > 0 ? (
              <Button label={t('ai.words.clear')} variant="ghost" onPress={() => report(aiBoard.clearSentence(state, sentence.id))} />
            ) : null}
          </View>
        )
      })}
    </View>
  )
}
