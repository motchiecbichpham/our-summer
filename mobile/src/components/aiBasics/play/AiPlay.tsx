import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { formatDuration, type AiSession, type AiWhatIfView, type MessageKey } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { ScenePage } from '../../layout'
import { FeedbackLine } from '../../play/FeedbackLine'
import { GuessCard, IntroCard, RestartCard, WhatHappened } from '../../play/PlayCards'
import { PlayCover, type CoverClose } from '../../play/PlayCover'
import { PlayTop } from '../../play/PlayTop'
import { LabCardPopup } from '../../lab/practice/LabPopup'
import { Button } from '../../ui'
import { AiBoard } from '../boards/AiBoard'
import { LessonGuide, Line } from '../LessonGuide'
import { WorkedExample } from '../WorkedExample'
import { AiCompletion } from './AiCompletion'
import { useAiPlay, type AiPlayApi } from './useAiPlay'

/** The scene's height below the status bar. */
const HERO_HEIGHT = 117

type AiPlayProps = {
  session: AiSession
  again: boolean
  onAgainHandled: () => void
  /** The previous screen: the ✕, and "Not now" on a restart opened with ?again=1. */
  onBack: () => void
  /** "Back to the lesson", at the end. */
  onToLesson: () => void
  /** "Practise", at the end. */
  onPractise: () => void
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** An AI lesson's activity (docs/specs/ai-basics.md, 4): the bar, a covering card when one is due, the board, the feedback. */
export function AiPlay({ session, again, onAgainHandled, onBack, onToLesson, onPractise, onWhatIf }: AiPlayProps) {
  const { t } = useI18n()
  const play = useAiPlay({ session, again, onAgainHandled, onBack })
  const { activity, lesson } = session
  const covered = play.phase !== 'playing'

  const close = { label: t('mobile.back'), onPress: onBack }

  return (
    <View style={styles.screen}>
      <View importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={covered} style={styles.screen}>
        <ScenePage
          scene="ai"
          heroHeight={HERO_HEIGHT}
          hero={
            <PlayTop
              title={t('ai.list.lessonN', { n: lesson.number })}
              onBack={onBack}
              backLabel={t('mobile.back')}
              timer={{ seconds: play.seconds, label: t('ai.play.timerLabel') }}
              progress={{ ...play.step, label: t('ai.play.progressLabel'), text: t('ai.play.progress', { n: play.step.done, total: play.step.total }) }}
            />
          }
        >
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
          <Line label={t('ai.guide.task')} value={lesson.task} />
          <FeedbackLine feedback={play.feedback} hint={t(`ai.hint.${activity.mode}` as MessageKey)} />
          <AiBoard activity={activity} state={play.state} onChange={(next) => play.change(next)} readOnly={covered} />
          {play.phase === 'playing' ? <Button icon="reset" variant="secondary" label={t('ai.play.reset')} onPress={play.openRestart} /> : null}
        </ScenePage>
      </View>
      <Cover play={play} session={session} close={close} onToLesson={onToLesson} onPractise={onPractise} onWhatIf={onWhatIf} />
    </View>
  )
}

type CoverProps = { play: AiPlayApi; session: AiSession; close: CoverClose; onToLesson: () => void; onPractise: () => void; onWhatIf: AiPlayProps['onWhatIf'] }

/** What covers the work area for the current step, if anything. */
function Cover({ play, session, close, onToLesson, onPractise, onWhatIf }: CoverProps) {
  const { t } = useI18n()
  const { lesson, activity } = session
  const prediction = session.learning.prediction
  switch (play.phase) {
    case 'intro':
      return (
        <PlayCover close={close}>
          <IntroCard
            eyebrow={t('ai.play.introEyebrow', { n: lesson.number })}
            title={lesson.title}
            hook={lesson.hook}
            intro={t(`ai.intro.${activity.mode}` as MessageKey)}
            onGo={play.go}
          >
            <WorkedExample text={lesson.workedExample} />
            <LessonGuide goal={lesson.goal} task={lesson.task} />
          </IntroCard>
        </PlayCover>
      )
    case 'restart':
      return (
        <LabCardPopup>
        <RestartCard
          body={play.progress.bestSeconds !== null ? t('ai.play.restartBest', { time: formatDuration(play.progress.bestSeconds) }) : t('ai.play.restartBody')}
          pending={play.restartPending}
          onRestart={() => void play.restart()}
          onCancel={play.cancelRestart}
        />
        </LabCardPopup>
      )
    case 'guess':
      return prediction ? (
        <PlayCover close={close}>
          <GuessCard prediction={prediction} busy={play.guessBusy} onGuess={(id) => void play.lockGuess(id)} />
        </PlayCover>
      ) : null
    case 'explain': {
      const { guess } = play
      if (!guess || !prediction) return null
      const textOf = (id: string) => prediction.options.find((o) => o.id === id)?.text ?? ''
      return (
        <PlayCover close={close}>
        <WhatHappened
          guessText={textOf(guess.optionId)}
          rightText={textOf(guess.result.correctOptionId)}
          correct={guess.result.myGuess.correct}
          why={guess.result.why}
          onNext={play.finishExplain}
        />
        </PlayCover>
      )
    }
    case 'done':
      return <AiCompletion session={session} progress={play.progress} stars={play.stars} close={close} onToLesson={onToLesson} onPractise={onPractise} onAgain={play.openRestart} onWhatIf={onWhatIf} />
    default:
      return null
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  note: { ...text.label, color: tokens.color.body, textAlign: 'center' },
})
