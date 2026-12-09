import { type ReactNode } from 'react'
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LabSession } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
import { SafetyCallout } from '../SafetyCallout'

export type LabInfo = 'steps' | 'safety' | null

type LabInfoModalProps = {
  info: LabInfo
  session: LabSession
  /** The steps done on the bench (shared `tickedSteps`). */
  ticked: Set<number>
  problems: number
  onClose: () => void
}

/** The web's Steps and Safety dialogs: the steps with their ticks and the problem count, or the safety notes. */
export function LabInfoModal({ info, session, ticked, problems, onClose }: LabInfoModalProps) {
  const { t, lang } = useI18n()
  const problemKey = new Intl.PluralRules(lang).select(problems) === 'one' ? 'labSteps.problems_one' : 'labSteps.problems_other'
  let body: ReactNode = null
  if (info === 'safety') body = <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
  if (info === 'steps') {
    body = (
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
  return (
    <Modal visible={info !== null} animationType="slide" onRequestClose={onClose} transparent>
      <View style={styles.backdrop}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.content}>
          <Text role="heading" style={styles.title}>
            {info === 'safety' ? t('experiment.safety') : t('labPractice.steps')}
          </Text>
          {body}
          <Button label={t('labPractice.close')} variant="ghost" onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: tokens.color.track },
  sheet: { flexGrow: 0, borderTopLeftRadius: tokens.radius.lg, borderTopRightRadius: tokens.radius.lg, backgroundColor: tokens.color.sheet },
  content: { gap: tokens.space[3], padding: tokens.space[4] },
  list: { gap: tokens.space[2] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
