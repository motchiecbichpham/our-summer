import { type ReactNode } from 'react'

import { useI18n } from '../../../i18n/useI18n'
import { guessOutcome } from '../../../shared'
import { GuessCard, RestartCard } from '../../aiBasics/play/PlayCards'
import { WhatIfResultCard } from '../learning/WhatIfResultCard'
import { LabIntroCard, WhatHappenedCard } from './LabCards'
import { LabCompletion } from './LabCompletion'
import { type LabPracticeProps } from './LabPractice'
import { type useLabPractice } from './useLabPractice'

type LabCoverProps = Pick<LabPracticeProps, 'session' | 'whatIf' | 'onToPractice' | 'onToExperiment' | 'onWhatIf'> & {
  lab: Pick<ReturnType<typeof useLabPractice>, 'play' | 'flow' | 'tapActions'>
}

/** The card over the bench for the current step, if any. */
export function LabCover({ session, whatIf, onToPractice, onToExperiment, onWhatIf, lab }: LabCoverProps): ReactNode {
  const { t } = useI18n()
  const { play, flow, tapActions } = lab
  switch (play.phase) {
    case 'intro':
      return <LabIntroCard session={session} tapActions={tapActions} onStart={() => play.setPhase('playing')} />
    case 'restart':
      return <RestartCard body={t('labRestart.body')} pending={flow.restartPending} onRestart={() => void flow.restart()} onCancel={flow.cancelRestart} />
    case 'guess':
      return play.prediction ? <GuessCard prediction={play.prediction} busy={flow.guessBusy} onGuess={(id) => void flow.guess(id)} /> : null
    case 'explain':
      return whatIf ? (
        <WhatIfResultCard whatIf={whatIf.view} guessOptionId={whatIf.guess} result={play.whatIfResult.result} failed={play.whatIfResult.failed} onBack={whatIf.onExit} />
      ) : (
        <WhatHappenedCard phenomenon={session.experiment.phenomenon} guess={guessOutcome(play.prediction, play.saves.progress.attempt)} onNext={() => play.setPhase('done')} />
      )
    case 'done':
      return (
        <LabCompletion
          session={session}
          progress={play.saves.progress}
          stars={play.saves.stars}
          onBack={onToPractice}
          onAgain={flow.openRestart}
          onToExperiment={onToExperiment}
          onWhatIf={onWhatIf}
        />
      )
    default:
      return null
  }
}
