// The item sheet (it replaces the web's LabActionMenu and ItemTooltip): a tap on the shelf, on the scene or on the 2D
// bench opens an item's actions (the shared `menuOptions`); "Put down" and "Add to…" then ask for a place or a
// container, picked in the sheet or tapped on the scene; an add leaves a stepper open to add more.
import { useCallback, useRef, useState } from 'react'

import { labRules, shelfRef, type LabRef, type LabSpot } from '../../../shared'
import { type LabPlay } from './useLabPlay'
import { type SceneCommand } from './useScene'

export type SheetMode = { kind: 'menu' } | { kind: 'pick'; action: 'place' | 'add' } | { kind: 'stepper'; container: LabRef }
export type Sheet = { ref: LabRef; mode: SheetMode }

export function useItemSheet(play: LabPlay, send: (message: SceneCommand) => void) {
  const { model, benchRef, phaseRef, perform } = play
  const [sheet, setSheetState] = useState<Sheet | null>(null)
  const sheetRef = useRef(sheet)
  const setSheet = useCallback((next: Sheet | null) => {
    sheetRef.current = next
    setSheetState(next)
  }, [])
  const [glow, setGlow] = useState<string[]>([])

  const close = useCallback(() => {
    setSheet(null)
    setGlow([])
  }, [setSheet])

  const open = useCallback(
    (ref: LabRef) => {
      if (phaseRef.current !== 'playing') return
      play.lastItem.current = ref.item
      play.coach.activity()
      setSheet({ ref, mode: { kind: 'menu' } })
      setGlow([])
    },
    [phaseRef, play.lastItem, play.coach, setSheet],
  )

  const openShelf = useCallback((slug: string) => open(shelfRef(model, benchRef.current, slug)), [open, model, benchRef])

  const choose = useCallback(
    (id: string) => {
      const current = sheetRef.current
      if (!current) return
      const { ref, mode } = current
      if (mode.kind === 'pick') {
        if (mode.action === 'add') {
          const container = labRules.parseRef(id)
          const result = perform({ kind: 'add', substance: ref.item, container })
          if (result === 'applied' && phaseRef.current === 'playing') {
            setSheet({ ref, mode: { kind: 'stepper', container } })
            setGlow([])
          } else if (result !== 'warning') close()
          return
        }
        perform({ kind: 'place', item: ref, target: labRules.toPlaceTarget(id) })
        close()
        return
      }
      const choice = id as labRules.MenuAction
      if (choice === 'place' || choice === 'add') {
        setSheet({ ref, mode: { kind: 'pick', action: choice } })
        setGlow(labRules.pickTargets(model, benchRef.current, ref, choice).map((x) => x.key))
        return
      }
      if (choice === 'look') {
        close()
        send({ type: 'look', key: labRules.refKey(ref) })
        return
      }
      perform(choice === 'put_back' ? { kind: 'put_back', item: ref } : choice === 'stir' ? { kind: 'stir', container: ref } : { kind: 'empty', container: ref })
      close()
    },
    [perform, phaseRef, model, benchRef, send, close, setSheet],
  )

  /** After a substance was dragged in: the stepper for that container, to add more (the web keeps it in hand). */
  const openStepper = useCallback(
    (substance: string, container: LabRef) => {
      setSheet({ ref: shelfRef(model, benchRef.current, substance), mode: { kind: 'stepper', container } })
      setGlow([])
    },
    [model, benchRef, setSheet],
  )

  /** The stepper's "Add one more". */
  const more = useCallback(() => {
    const current = sheetRef.current
    if (current?.mode.kind !== 'stepper') return
    if (perform({ kind: 'add', substance: current.ref.item, container: current.mode.container }) !== 'applied') return
    if (phaseRef.current !== 'playing') close()
  }, [perform, phaseRef, close])

  /** A tap on an item (the scene or the 2D bench): the target while picking, else its actions. */
  const tapItem = useCallback(
    (ref: LabRef) => {
      if (sheetRef.current?.mode.kind === 'pick') choose(labRules.refKey(ref))
      else open(ref)
    },
    [choose, open],
  )

  /** A tap on a free table spot: the place, while picking one. */
  const tapSpot = useCallback(
    (spot: LabSpot) => {
      const mode = sheetRef.current?.mode
      if (mode?.kind === 'pick' && mode.action === 'place') choose(spot)
    },
    [choose],
  )

  return { sheet, glow, open, openShelf, openStepper, close, choose, more, tapItem, tapSpot }
}

export type ItemSheetApi = ReturnType<typeof useItemSheet>
