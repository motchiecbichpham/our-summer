import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LabSession } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'

type StepsInfoProps = {
  session: LabSession
  /** The steps done on the bench (shared `tickedSteps`). */
  ticked: Set<number>
  problems: number
}

/** The Steps popup's content, as the web's dialog: the steps with their ticks, and the problem count. */
export function StepsInfo({ session, ticked, problems }: StepsInfoProps) {
  const { t, lang } = useI18n()
  const problemKey = new Intl.PluralRules(lang).select(problems) === 'one' ? 'labSteps.problems_one' : 'labSteps.problems_other'
  return (
    <>
      <View role="list" style={styles.list}>
        {session.steps.map((step) => (
          <Text key={step.position} role="listitem" style={styles.text}>
            {ticked.has(step.position) ? `✓ ${step.position}. ${step.text} (${t('labSteps.ticked')})` : `${step.position}. ${step.text}`}
          </Text>
        ))}
      </View>
      <Text style={styles.strong}>{problems === 0 ? t('labSteps.noProblems') : t(problemKey, { count: problems })}</Text>
    </>
  )
}

const styles = StyleSheet.create({
  list: { gap: tokens.space[2] },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
