// The reactions on the bench: a move plays its container's reaction in the scene (the same one again plays weaker),
// and a reload or a remount draws those already shown at their end state.
import { useCallback, useState, type RefObject } from 'react'

import { labRules, reactionToPlay, type LabFact, type LabRef, type LabText } from '../../../shared'
import { type SceneCommand } from './useScene'

export function useReactions(model: labRules.LabModel, tx: LabText, benchRef: RefObject<LabFact[]>, send: (message: SceneCommand) => void) {
  /** What the last reaction looked like, in words (the 2D bench's hint). */
  const [reactionText, setReactionText] = useState<string | null>(null)

  /** The reaction just played, said over the scene until the next move. */
  const [caption, setCaption] = useState<string | null>(null)

  const playReaction = useCallback(
    (container: LabRef, before: labRules.ReactionState | null, next: LabFact[], stirred = false) => {
      const play = reactionToPlay(model, before, next, container, stirred)
      setCaption(play ? tx.effect(play) : null)
      if (!play) return
      send({ type: 'effect', key: labRules.refKey(container), effect: play.reaction.effect, strength: play.strength, tint: play.tint, instant: false })
      setReactionText(tx.effect(play))
    },
    [model, tx, send],
  )

  const replay = useCallback((): SceneCommand[] => {
    const now = benchRef.current
    return labRules.placedWith(model, now, 'container').flatMap((c) => {
      const play = reactionToPlay(model, null, now, c)
      return play ? [{ type: 'effect' as const, key: labRules.refKey(c), effect: play.reaction.effect, strength: play.strength, tint: play.tint, instant: true }] : []
    })
  }, [model, benchRef])

  return { reactionText, setReactionText, caption, setCaption, playReaction, replay }
}
