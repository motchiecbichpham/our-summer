import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type LearningOption } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { ChoiceList } from '../lab/learning/ChoiceList'
import { Button, ListItem } from '../ui'

/** What the panel needs of a What if: the lab's and AI Basics' both have it. */
export type WhatIfChoice = { id: string; label: string; question: string; options: LearningOption[]; done: boolean; myGuess: string | null }

type WhatIfPanelProps<W extends WhatIfChoice> = { whatIfs: W[]; onStart: (whatIf: W, guessOptionId: string) => void }

/** In the completion card: the What ifs, then the chosen one's question (docs/specs/lab-learning-loop.md, 4.3). */
export function WhatIfPanel<W extends WhatIfChoice>({ whatIfs, onStart }: WhatIfPanelProps<W>) {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<W | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  if (whatIfs.length === 0) return null
  return (
    <View style={styles.box}>
      <Text role="heading" style={styles.title}>
        {t('learn.whatIfTitle')}
      </Text>
      {chosen ? (
        <>
          <Text style={styles.strong}>{chosen.label}</Text>
          <ChoiceList legend={chosen.question} options={chosen.options} value={pick} onChange={setPick} />
          <View style={styles.actions}>
            <Button label={t('learn.back')} variant="secondary" onPress={() => setChosen(null)} />
            <Button label={t('learn.tryIt')} disabled={!pick} onPress={() => pick && onStart(chosen, pick)} />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.text}>{t('learn.whatIfIntro')}</Text>
          {whatIfs.map((w) => (
            <ListItem
              key={w.id}
              title={w.label}
              subtitle={w.done ? `✓ ${t('learn.done')}` : undefined}
              onPress={() => {
                setChosen(w)
                setPick(w.myGuess)
              }}
            />
          ))}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2] },
  title: text.heading,
  strong: { flexShrink: 1, ...text.strong, color: tokens.color.ink },
  text: { ...text.body, color: tokens.color.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: tokens.space[2] },
})
