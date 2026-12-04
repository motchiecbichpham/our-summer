import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { CoachFigure, CoachFigureState } from '../../../three/CoachFigure'

type RecapSceneProps = {
  /** What Pin does now. */
  pose: CoachFigureState
  /** The caption line to show, or null (between lines, or captions off). */
  caption: string | null
  /** Dimmed while a question covers the scene. */
  dimmed: boolean
  /** The question card or a state message, over the scene. */
  children?: ReactNode
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Pin, the 3D coach, posed to the narration, with the captions under him (spec 4, "Recap player"). */
export function RecapScene({ pose, caption, dimmed, children }: RecapSceneProps) {
  const figureEl = useRef<HTMLDivElement>(null)
  const figureRef = useRef<CoachFigure | null>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const el = figureEl.current
    if (!el) return
    let disposed = false
    void (async () => {
      try {
        const { createCoachFigure } = await import('../../../three')
        if (disposed) return
        figureRef.current = createCoachFigure(el, { reducedMotion: reducedMotion() })
      } catch (err) {
        console.error('Could not load the 3D coach; showing the flat one', err)
        if (!disposed) setFlat(true)
      }
    })()
    return () => {
      disposed = true
      figureRef.current?.dispose()
      figureRef.current = null
    }
  }, [])

  useEffect(() => {
    figureRef.current?.setState(pose)
  }, [pose])

  return (
    <div className={`recap__scene ${dimmed ? 'is-dimmed' : ''}`.trim()}>
      <div className="recap__figure" ref={figureEl} aria-hidden="true">
        {flat && (
          <span className="coach__flat">
            <span className="coach__flat-eye" />
          </span>
        )}
      </div>
      {caption && (
        <p className="recap__caption">
          {caption}
        </p>
      )}
      {children}
    </div>
  )
}
