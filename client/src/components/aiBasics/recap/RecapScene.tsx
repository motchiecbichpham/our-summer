import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { CoachFigure, CoachFigureState } from '../../../three/CoachFigure'

type RecapSceneProps = {
  pose: CoachFigureState
  /** Paused at a question: the scene dims under the card. */
  dimmed: boolean
  children?: ReactNode
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Pin, the 3D coach, posed to the narration (docs/specs/ai-lesson-recap.md, 4). A flat Pin if 3D can't load. */
export function RecapScene({ pose, dimmed, children }: RecapSceneProps) {
  const stage = useRef<HTMLDivElement>(null)
  const figure = useRef<CoachFigure | null>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    let disposed = false
    void (async () => {
      try {
        const { createCoachFigure } = await import('../../../three')
        if (disposed) return
        figure.current = createCoachFigure(el, { reducedMotion: prefersReducedMotion() })
      } catch (err) {
        console.error('Could not load the 3D coach for the recap; showing the flat one', err)
        if (!disposed) setFlat(true)
      }
    })()
    return () => {
      disposed = true
      figure.current?.dispose()
      figure.current = null
    }
  }, [])

  useEffect(() => {
    figure.current?.setState(pose)
  })

  return (
    <div className={`recap-scene ${dimmed ? 'is-dimmed' : ''}`.trim()}>
      <div className="recap-scene__stage" ref={stage} aria-hidden="true">
        {flat && (
          <span className="coach__flat recap-scene__flat">
            <span className="coach__flat-eye" />
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
