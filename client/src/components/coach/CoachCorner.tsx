// Pin's corner: the 3D figure (or a flat avatar without WebGL), the bubble, Help me and Hide.
// See docs/specs/practice-coach.md, "What the student sees".
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
// `import type` keeps three.js out of the main bundle.
import type { CoachFigure } from '../../three/CoachFigure'
import { CoachBubble } from './CoachBubble'
import { type Coach } from './useCoach'

type Point = { x: number; y: number }

type CoachCornerProps = {
  coach: Coach
  /** A part or anchor key's position on screen (client coordinates), for pointing */
  screenOf: (key: string) => Point | null
  /** A tooltip or menu is open nearby: fade and let clicks through */
  dimmed: boolean
  /** A cover or dialog is open: hidden and not rendering */
  asleep: boolean
  onHelp: () => void
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function CoachCorner({ coach, screenOf, dimmed, asleep, onHelp }: CoachCornerProps) {
  const { t } = useI18n()
  const figureEl = useRef<HTMLDivElement>(null)
  const figureRef = useRef<CoachFigure | null>(null)
  const [flat, setFlat] = useState(false)
  const off = coach.mode === 'off'
  const shown = !off && !asleep
  const open = shown && !coach.hidden

  // Pin loads with the 3D chunk, once, and stays until the mission page closes.
  useEffect(() => {
    const el = figureEl.current
    if (!el || off) return
    let disposed = false
    void (async () => {
      try {
        const { createCoachFigure } = await import('../../three')
        if (disposed) return
        figureRef.current = createCoachFigure(el, { reducedMotion: reducedMotion() })
      } catch {
        if (!disposed) setFlat(true)
      }
    })()
    return () => {
      disposed = true
      figureRef.current?.dispose()
      figureRef.current = null
    }
  }, [off])

  useEffect(() => {
    figureRef.current?.setAwake(open)
  }, [open])

  useEffect(() => {
    const figure = figureRef.current
    if (!figure) return
    figure.setState(coach.look)
    figure.pointAt(coach.message?.focusKey ? screenOf(coach.message.focusKey) : null)
  }, [coach.look, coach.message, screenOf])

  // While the student drags, Pin's head follows the pointer.
  useEffect(() => {
    if (coach.look !== 'watching') {
      figureRef.current?.lookAt(null)
      return
    }
    const onMove = (e: PointerEvent) => figureRef.current?.lookAt({ x: e.clientX, y: e.clientY })
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [coach.look])

  if (off) return null

  return (
    <aside
      className={`coach coach--${coach.look} ${coach.hidden ? 'coach--hidden' : ''} ${dimmed ? 'is-dimmed' : ''}`.trim()}
      aria-label={t('coach.label')}
      hidden={asleep}
    >
      {shown && (
        <CoachBubble message={coach.message} thinking={coach.thinking} onClose={coach.dismiss} onPin={coach.setPinned} />
      )}
      <div className="coach__figure" ref={figureEl} hidden={!open} aria-hidden="true">
        {flat && (
          <span className="coach__flat">
            <span className="coach__flat-eye" />
            <span className="coach__flat-eye" />
          </span>
        )}
      </div>
      {open ? (
        <div className="coach__controls">
          <button type="button" className="btn btn--ghost btn--tool coach__help" onClick={onHelp}>
            {t('coach.help')}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--tool coach__hide"
            onClick={() => coach.setHidden(true)}
            aria-label={t('coach.hide')}
          >
            –
          </button>
        </div>
      ) : (
        <button type="button" className="coach__avatar" onClick={() => coach.setHidden(false)} aria-label={t('coach.show')}>
          <span className="coach__flat coach__flat--small" aria-hidden="true">
            <span className="coach__flat-eye" />
            <span className="coach__flat-eye" />
          </span>
        </button>
      )}
    </aside>
  )
}
