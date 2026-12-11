import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration, type AiSession, type AiWhatIfView, type MessageKey } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { AiBoard } from '../boards/AiBoard'
import { AiCompletion } from './AiCompletion'
import { FeedbackLine } from './FeedbackLine'
import { PlayBar } from './PlayBar'
import { GuessCard, IntroCard, RestartCard, WhatHappened } from './PlayCards'
import { useAiPlay, type AiPlayApi } from './useAiPlay'

type AiPlayProps = {
  session: AiSession
  again: boolean
  onAgainHandled: () => void
  /** Back to where the student came from ("Back to the lesson", or "Not now" on a restart opened with ?again=1). */
  onLeave: () => void
  /** The bar's Exit: the Practice tab, as the web's AiPlay (docs/specs/practice.md). */
  onExit: () => void
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** An AI lesson's activity (docs/specs/ai-basics.md, 4): the bar, a covering card when one is due, the board, the feedback. */
export function AiPlay({ session, again, onAgainHandled, onLeave, onExit, onWhatIf }: AiPlayProps) {
  const { t } = useI18n()
  const play = useAiPlay({ session, again, onAgainHandled, onLeave })
  const { activity, lesson } = session
  const covered = play.phase !== 'playing'

  return (
    <View style={styles.main}>
      <PlayBar
        title={lesson.title}
        done={play.step.done}
        total={play.step.total}
        seconds={play.seconds}
        minutes={lesson.minutes}
        onExit={onExit}
        onReset={play.phase === 'playing' ? play.openRestart : null}
      />
      {play.toast ? (
        <Text role="status" accessibilityLiveRegion="polite" style={styles.note}>
          {play.toast}
        </Text>
      ) : null}
      {play.offline ? (
        <Text role="alert" style={styles.note}>
          {t('ai.play.offline')}
        </Text>
      ) : null}
      <Cover play={play} session={session} onLeave={onLeave} onWhatIf={onWhatIf} />
      <View importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={covered} style={styles.main}>
        <AiBoard activity={activity} state={play.state} onChange={(next) => play.change(next)} readOnly={covered} />
        <FeedbackLine feedback={play.feedback} hint={t(`ai.hint.${activity.mode}` as MessageKey)} />
      </View>
    </View>
  )
}

type CoverProps = { play: AiPlayApi; session: AiSession; onLeave: () => void; onWhatIf: AiPlayProps['onWhatIf'] }

/** The card over the work area for the current step, if any. */
function Cover({ play, session, onLeave, onWhatIf }: CoverProps) {
  const { t } = useI18n()
  const { lesson, activity } = session
  const prediction = session.learning.prediction
  switch (play.phase) {
    case 'intro':
      return (
        <IntroCard
          eyebrow={t('ai.play.introEyebrow', { n: lesson.number })}
          title={lesson.title}
          hook={lesson.hook}
          intro={t(`ai.intro.${activity.mode}` as MessageKey)}
          onGo={play.go}
        />
      )
    case 'restart':
      return (
        <RestartCard
          body={play.progress.bestSeconds !== null ? t('ai.play.restartBest', { time: formatDuration(play.progress.bestSeconds) }) : t('ai.play.restartBody')}
          pending={play.restartPending}
          onRestart={() => void play.restart()}
          onCancel={play.cancelRestart}
        />
      )
    case 'guess':
      return prediction ? <GuessCard prediction={prediction} busy={play.guessBusy} onGuess={(id) => void play.lockGuess(id)} /> : null
    case 'explain': {
      const { guess } = play
      if (!guess || !prediction) return null
      const textOf = (id: string) => prediction.options.find((o) => o.id === id)?.text ?? ''
      return (
        <WhatHappened
          guessText={textOf(guess.optionId)}
          rightText={textOf(guess.result.correctOptionId)}
          correct={guess.result.myGuess.correct}
          why={guess.result.why}
          onNext={play.finishExplain}
        />
      )
    }
    case 'done':
      return <AiCompletion session={session} progress={play.progress} stars={play.stars} onToLesson={onLeave} onAgain={play.openRestart} onWhatIf={onWhatIf} />
    default:
      return null
  }
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[4] },
  note: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
