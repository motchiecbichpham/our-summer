import { StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration, type AiProgress, type AiSession, type AiWhatIfView, type MessageKey, type StarResult } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button, Card } from '../../ui'
import { WhatIfPanel } from './WhatIfPanel'

type AiCompletionProps = {
  session: AiSession
  progress: AiProgress
  /** The stars of the save that finished the attempt; null after a reload (no stars line then). */
  stars: StarResult | null
  onToLesson: () => void
  onAgain: () => void
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** The lesson is done: time, mistakes, stars, the What ifs, and where to go next. */
export function AiCompletion({ session, progress, stars, onToLesson, onAgain, onWhatIf }: AiCompletionProps) {
  const { t } = useI18n()
  return (
    <Card>
      <Text role="heading" style={styles.title}>
        {t('ai.done.title')}
      </Text>
      <Text style={styles.text}>{t('labDone.time', { time: formatDuration(progress.activeSeconds) })}</Text>
      <Text style={styles.text}>{progress.mistakes === 0 ? t('done.noMistakes') : t('done.mistakes', { n: progress.mistakes })}</Text>
      {progress.attempt > 1 && progress.bestSeconds !== null ? <Text style={styles.text}>{t('done.best', { time: formatDuration(progress.bestSeconds) })}</Text> : null}
      {stars ? <StarsLine stars={stars} /> : null}
      <WhatIfPanel whatIfs={session.learning.whatIfs} onStart={onWhatIf} />
      <Button label={t('ai.done.toLesson')} onPress={onToLesson} />
      <Button label={t('labCta.again')} variant="ghost" onPress={onAgain} />
    </Card>
  )
}

/** The stars this finish earned, by award (the web's celebration, without the animation). */
export function StarsLine({ stars }: { stars: StarResult }) {
  const { t } = useI18n()
  const earned = stars.awards.reduce((sum, a) => sum + a.stars, 0)
  if (earned === 0) return <Text style={styles.text}>{t('stars.none')}</Text>
  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.stars}>
        {t('stars.earned', { n: earned })}
      </Text>
      {stars.awards.map((a) => (
        <Text key={a.kind} style={styles.text}>
          ★ {t(`stars.award.${a.kind}` as MessageKey)} {t('stars.plus', { n: a.stars })}
        </Text>
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  stars: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color['success-ink'] },
})
