// Puts the lab together: the scene (WebView), the bench and its moves, the item sheet, and the steps around them.
// The scene reads the bench and hands taps back through a ref, so it always sees the latest of each.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { benchViewOf, type LabSession } from '../../../shared'
import { useItemSheet } from './useItemSheet'
import { useLabFlow } from './useLabFlow'
import { useLabPlay, type WhatIfRun } from './useLabPlay'
import { useScene, type SceneLink } from './useScene'

/** How long what Pin points at glows (the web's coach focus). */
const FOCUS_MS = 3000

const NO_LINK: SceneLink = { view: () => ({ placed: [], containers: [], glow: [], highlight: null }), replay: () => [], pick: () => {}, pickSpot: () => {} }

type Options = { session: LabSession; again: boolean; whatIf: WhatIfRun | null; onAgainHandled: () => void; onExit: () => void }

export function useLabPractice({ session, again, whatIf, onAgainHandled, onExit }: Options) {
  const link = useRef<SceneLink>(NO_LINK)
  const scene = useScene(session.items, link)
  const play = useLabPlay({ session, again, whatIf, send: scene.send })
  const sheet = useItemSheet(play, scene.send)
  const flow = useLabFlow({ play, send: scene.send, closeSheet: sheet.close, onAgainHandled, onExit })

  // What Pin points at glows on the bench for a moment, while nothing is open.
  const focusKey = play.coach.last?.focusKey ?? null
  const [focus, setFocus] = useState<string | null>(null)
  useEffect(() => {
    setFocus(focusKey)
    if (!focusKey) return
    const id = setTimeout(() => setFocus(null), FOCUS_MS)
    return () => clearTimeout(id)
  }, [focusKey, play.coach.last])
  const highlight = sheet.sheet ? null : focus
  const view = useMemo(() => benchViewOf(play.model, play.bench, sheet.glow, highlight), [play.model, play.bench, sheet.glow, highlight])

  useLayoutEffect(() => {
    link.current = { view: () => view, replay: play.replay, pick: sheet.tapItem, pickSpot: sheet.tapSpot }
  })

  const { showBench, status } = scene
  useEffect(() => {
    if (status === 'ready') showBench(view)
  }, [showBench, status, view])

  return { scene, play, sheet, flow }
}
