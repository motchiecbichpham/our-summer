// Puts the lab together: the scene (WebView), the bench and its moves, the item sheet, and the steps around them.
// The scene reads the bench and hands taps back through a ref, so it always sees the latest of each.
import * as ScreenOrientation from 'expo-screen-orientation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { useI18n } from '../../../i18n/useI18n'
import { benchViewOf, type LabRef, type LabSession } from '../../../shared'
import { useBenchDrag } from './useBenchDrag'
import { useDragStart } from './useDragStart'
import { useItemSheet } from './useItemSheet'
import { useLabFlow } from './useLabFlow'
import { useLabPlay, type WhatIfRun } from './useLabPlay'
import { useRinse } from './useRinse'
import { useScene, type SceneLink } from './useScene'
import { useScreenReader } from './useScreenReader'

/** How long what Pin points at glows (the web's coach focus). */
const FOCUS_MS = 3000

const NO_LINK: SceneLink = { view: () => ({ placed: [], containers: [], glow: [], highlight: null }), replay: () => [], pick: () => {}, pickSpot: () => {} }

type Options = { session: LabSession; again: boolean; whatIf: WhatIfRun | null; onAgainHandled: () => void; onBack: () => void }

export function useLabPractice({ session, again, whatIf, onAgainHandled, onBack }: Options) {
  const link = useRef<SceneLink>(NO_LINK)
  const scene = useScene(session.items, link)
  const play = useLabPlay({ session, again, whatIf, send: scene.send })
  const sheet = useItemSheet(play, scene.send)
  const rinse = useRinse(play)
  const flow = useLabFlow({ play, send: scene.send, closeSheet: sheet.close, onAgainHandled, onBack })
  const { t } = useI18n()
  const screenReader = useScreenReader()
  /** Items are tapped, with their full actions (FR-8); else they are dragged and a tap only offers "Empty and rinse". */
  const tapActions = screenReader || scene.status === 'failed'
  const dragEnabled = !screenReader && scene.status === 'ready'
  const drag = useBenchDrag({
    model: play.model,
    benchRef: play.benchRef,
    playing: play.phase === 'playing',
    enabled: dragEnabled,
    perform: play.perform,
    probe: scene.probe,
    onWarn: (warning) => {
      const notice = { tone: 'warn' as const, text: t(`labWarn.${warning}`) }
      play.setFeedback(notice)
      play.coach.say(notice)
    },
    onGesture: (on, item) => {
      play.coach.setGesture(on)
      if (!on) return
      play.lastItem.current = item
      play.coach.activity()
      sheet.close()
      rinse.clear()
    },
  })
  const dragStart = useDragStart(drag)

  // Turned over from one landscape side to the other: what the drag measured moved (E-2).
  const { cancel } = dragStart
  const cancelDrag = useRef(cancel)
  useLayoutEffect(() => {
    cancelDrag.current = cancel
  })
  useEffect(() => {
    const sub = ScreenOrientation.addOrientationChangeListener(() => cancelDrag.current())
    return () => sub.remove()
  }, [])

  // The screen reader was turned off with an item's actions open: they go.
  const { close: closeSheet, openShelf } = sheet
  useEffect(() => {
    if (!tapActions) closeSheet()
  }, [tapActions, closeSheet])

  const { lastItem, coach } = play
  const tapShelf = useCallback(
    (slug: string) => {
      if (tapActions) openShelf(slug)
    },
    [tapActions, openShelf],
  )
  /** A tap on an item of the 3D bench: its actions, or only "Empty and rinse" on a filled container (FR-7). */
  const tapBench = (ref: LabRef) => {
    if (tapActions) {
      sheet.tapItem(ref)
      return
    }
    lastItem.current = ref.item
    coach.activity()
    rinse.offer(ref)
  }

  // What Pin points at glows on the bench for a moment, while nothing is open.
  const focusKey = play.coach.last?.focusKey ?? null
  const [focus, setFocus] = useState<string | null>(null)
  useEffect(() => {
    setFocus(focusKey)
    if (!focusKey) return
    const id = setTimeout(() => setFocus(null), FOCUS_MS)
    return () => clearTimeout(id)
  }, [focusKey, play.coach.last])
  // While a drag runs its targets glow and the one under the finger is lit; else the sheet's and Pin's.
  const glow = drag.glow ?? sheet.glow
  const highlight = drag.glow ? drag.highlight : sheet.sheet ? null : focus
  const view = useMemo(() => benchViewOf(play.model, play.bench, glow, highlight), [play.model, play.bench, glow, highlight])

  useLayoutEffect(() => {
    // The tap a drag ends with (a hold let go in place) is not also a tap.
    link.current = {
      view: () => view,
      replay: play.replay,
      pick: (ref) => {
        if (!drag.justEnded()) tapBench(ref)
      },
      pickSpot: (spot) => {
        if (drag.justEnded()) return
        rinse.clear()
        sheet.tapSpot(spot)
      },
    }
  })

  const { showBench, status } = scene
  useEffect(() => {
    if (status === 'ready') showBench(view)
  }, [showBench, status, view])

  return { scene, play, sheet, flow, drag, dragStart, dragEnabled, screenReader, tapActions, tapShelf, rinse }
}
