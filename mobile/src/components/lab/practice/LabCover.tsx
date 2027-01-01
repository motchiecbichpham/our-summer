import { type ReactNode } from 'react'

import { useI18n } from '../../../i18n/useI18n'
import { guessOutcome } from '../../../shared'
import { PlayCover } from '../../play/PlayCover'
import { GuessCard, RestartCard } from '../../play/PlayCards'
import { WhatIfResultCard } from '../learning/WhatIfResultCard'
import { LabIntroCard, WhatHappenedCard } from './LabCards'
import { LabCompletion } from './LabCompletion'
import { LabCardPopup } from './LabPopup'
import { type LabPracticeProps } from './LabPractice'
import { type ViewRef } from './measure'
import { type useLabPractice } from './useLabPractice'

type LabCoverProps = Pick<LabPracticeProps, 'session' | 'whatIf' | 'onBack' | 'onToExperiment' | 'onWhatIf'> & {
  lab: Pick<ReturnType<typeof useLabPractice>, 'play' | 'flow' | 'tapActions'>
  boxRef: ViewRef
}

/** What covers the bench for the current step, if anything: a whole page, or a small card to start again. */
export function LabCover({ session, whatIf, onBack, onToExperiment, onWhatIf, lab, boxRef }: LabCoverProps): ReactNode {
  const { t } = useI18n()
  const { play, flow, tapActions } = lab
  const close = { label: t('sim.exitShort'), onPress: whatIf ? whatIf.onExit : onBack }
  const page = (content: ReactNode) => (
    <PlayCover close={close} boxRef={boxRef}>
      {content}
    </PlayCover>
  )
  switch (play.phase) {
    case 'intro':
      return page(<LabIntroCard session={session} tapActions={tapActions} onStart={() => play.setPhase('playing')} />)
    case 'restart':
      return (
        <LabCardPopup boxRef={boxRef}>
          <RestartCard body={t('labRestart.body')} pending={flow.restartPending} onRestart={() => void flow.restart()} onCancel={flow.cancelRestart} />
        </LabCardPopup>
      )
    case 'guess':
      return play.prediction ? page(<GuessCard prediction={play.prediction} busy={flow.guessBusy} onGuess={(id) => void flow.guess(id)} />) : null
    case 'explain':
      return page(
        whatIf ? (
          <WhatIfResultCard whatIf={whatIf.view} guessOptionId={whatIf.guess} result={play.whatIfResult.result} failed={play.whatIfResult.failed} onBack={whatIf.onExit} />
        ) : (
          <WhatHappenedCard phenomenon={session.experiment.phenomenon} guess={guessOutcome(play.prediction, play.saves.progress.attempt)} onNext={() => play.setPhase('done')} />
        ),
      )
    case 'done':
      return (
        <LabCompletion
          session={session}
          progress={play.saves.progress}
          stars={play.saves.stars}
          close={close}
          boxRef={boxRef}
          onAgain={flow.openRestart}
          onToExperiment={onToExperiment}
          onWhatIf={onWhatIf}
        />
      )
    default:
      return null
  }
}
