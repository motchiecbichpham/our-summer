// The steps around the bench, as the web's LabPractice: the guess before the last step (docs/specs/lab-learning-loop.md,
// 4.2), and "Start again?" (a restart keeps the best time and starts a new attempt).
import { useCallback, useState } from 'react'

import { restartLab } from '../../../api/labPractice'
import { postPrediction } from '../../../api/learning'
import { useI18n } from '../../../i18n/useI18n'
import { labRules, type LabPhase } from '../../../shared'
import { type LabPlay } from './useLabPlay'
import { type SceneCommand } from './useScene'

type FlowOptions = {
  play: LabPlay
  send: (message: SceneCommand) => void
  closeSheet: () => void
  onAgainHandled: () => void
  /** "Not now" on a restart opened with `?again=1`: back to Practice, as the web does. */
  onBack: () => void
}

export function useLabFlow({ play, send, closeSheet, onAgainHandled, onBack }: FlowOptions) {
  const { t, lang } = useI18n()
  const [guessBusy, setGuessBusy] = useState(false)
  const [restartPending, setRestartPending] = useState(false)
  const [restartFrom, setRestartFrom] = useState<LabPhase | null>(null)
  const attempt = play.saves.progress.attempt

  const guess = async (optionId: string) => {
    setGuessBusy(true)
    try {
      const result = await postPrediction(play.slug, optionId, lang, attempt)
      play.setPrediction((p) => (p ? { ...p, myGuess: result.myGuess, guessedInAttempt: attempt } : p))
    } catch {
      // Not saved: go on without the comparison line rather than block the lab.
      play.setPrediction((p) => (p ? { ...p, myGuess: null, guessedInAttempt: attempt } : p))
    } finally {
      setGuessBusy(false)
    }
    play.guessedAttempt.current = attempt
    play.setPhase('playing')
    const pending = play.pendingAdd.current
    play.pendingAdd.current = null
    if (pending) play.perform(pending)
  }

  const openRestart = useCallback(() => {
    closeSheet()
    setRestartFrom(play.phaseRef.current)
    play.setPhase('restart')
  }, [closeSheet, play])

  const restart = async () => {
    setRestartPending(true)
    try {
      await play.saves.flush()
      const { progress: fresh } = await restartLab(play.slug)
      play.finishShown.current = false
      play.saves.setStars(null)
      send({ type: 'clear', keys: labRules.placedWith(play.model, play.benchRef.current, 'container').map(labRules.refKey) })
      play.saves.applyServer(fresh)
      play.setFeedback(null)
      play.setReactionText(null)
      play.setCaption(null)
      setRestartFrom(null)
      play.setPhase('playing')
      onAgainHandled()
    } catch {
      play.setToast(t('ai.play.restartError'))
    } finally {
      setRestartPending(false)
    }
  }

  const cancelRestart = () => {
    if (restartFrom === null) {
      onAgainHandled()
      onBack()
      return
    }
    play.setPhase(restartFrom)
    setRestartFrom(null)
  }

  return { guessBusy, restartPending, guess, openRestart, restart, cancelRestart }
}
