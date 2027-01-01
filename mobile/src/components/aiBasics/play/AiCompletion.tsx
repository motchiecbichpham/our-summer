import { useI18n } from '../../../i18n/useI18n'
import { type AiProgress, type AiSession, type AiWhatIfView, type StarResult } from '../../../shared'
import { DoneCover } from '../../play/DoneCover'
import { type CoverClose } from '../../play/PlayCover'
import { WhatIfPanel } from '../../play/WhatIfPanel'
import { AnswerText } from '../../lab/AnswerText'
import { Callout } from '../../lab/Callout'
import { Button, TextLink } from '../../ui'

type AiCompletionProps = {
  session: AiSession
  progress: AiProgress
  stars: StarResult | null
  close: CoverClose
  onToLesson: () => void
  onPractise: () => void
  onAgain: () => void
  onWhatIf: (whatIf: AiWhatIfView, guessOptionId: string) => void
}

/** The lesson is done: time, mistakes, stars, the What ifs, and where to go next. */
export function AiCompletion({ session, progress, stars, close, onToLesson, onPractise, onAgain, onWhatIf }: AiCompletionProps) {
  const { t } = useI18n()
  return (
    <DoneCover title={t('ai.done.title')} progress={progress} stars={stars} close={close}>
      <Callout tone="sun" icon="suggestion" title={t('ai.done.learned')}>
        <AnswerText text={session.lesson.bigIdea} />
      </Callout>
      <WhatIfPanel whatIfs={session.learning.whatIfs} onStart={onWhatIf} />
      <Button label={t('ai.practice.cta')} onPress={onPractise} />
      <Button label={t('labCta.again')} variant="secondary" onPress={onAgain} />
      <TextLink label={t('ai.done.toLesson')} onPress={onToLesson} />
    </DoneCover>
  )
}
