import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import { type TrayTile } from './simulation'

const DRAG_THRESHOLD = 6

type PartsTrayProps = {
  tiles: TrayTile[]
  thumbs: Record<string, string>
  /** A click or Enter on a tile */
  onOpen: (device: string, tile: HTMLElement) => void
  /** Pointer drag from a tile: start, move and end in client coordinates */
  onDragStart: (device: string) => boolean
  onDragMove: (x: number, y: number) => void
  onDragEnd: (x: number, y: number) => void
  onHover: (device: string | null, tile: HTMLElement | null, immediate: boolean) => void
}

/** One tile per device: thumbnail, name, kind tag, how many are left, and ✓ or ✕. */
export function PartsTray(props: PartsTrayProps) {
  const { t } = useI18n()
  const press = useRef<{ device: string; x: number; y: number; dragging: boolean; id: number } | null>(null)
  const dragged = useRef(false)

  const down = (device: string) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    press.current = { device, x: e.clientX, y: e.clientY, dragging: false, id: e.pointerId }
    // Capture at once, so every move reaches the tile even when the pointer jumps onto the board.
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = press.current
    if (!p) return
    if (!p.dragging && Math.hypot(e.clientX - p.x, e.clientY - p.y) > DRAG_THRESHOLD) {
      if (!props.onDragStart(p.device)) {
        press.current = null
        return
      }
      p.dragging = true
      props.onHover(null, null, false)
    }
    if (p.dragging) props.onDragMove(e.clientX, e.clientY)
  }
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = press.current
    press.current = null
    if (p && e.currentTarget.hasPointerCapture(p.id)) e.currentTarget.releasePointerCapture(p.id)
    if (p?.dragging) {
      // The click that follows a drag must not open the menu.
      dragged.current = true
      props.onDragEnd(e.clientX, e.clientY)
    }
  }

  return (
    <section className="parts-tray" aria-label={t('sim.tray')}>
      <ul className="parts-tray__list">
        {props.tiles.map(({ device, left, onBoard, wrong }) => (
          <li key={device.slug}>
            <button
              type="button"
              className={`parts-tray__tile ${wrong ? 'is-wrong' : onBoard ? 'is-placed' : ''}`.trim()}
              onPointerDown={down(device.slug)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onClick={(e) => {
                if (dragged.current) {
                  dragged.current = false
                  return
                }
                props.onOpen(device.slug, e.currentTarget)
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && props.onHover(device.slug, e.currentTarget, false)}
              onPointerLeave={() => props.onHover(null, null, false)}
              onFocus={(e) => props.onHover(device.slug, e.currentTarget, true)}
              onBlur={() => props.onHover(null, null, false)}
              aria-describedby="device-tooltip"
            >
              <span className="parts-tray__thumb" aria-hidden="true">
                {props.thumbs[device.slug] ? <img src={props.thumbs[device.slug]} alt="" draggable={false} /> : null}
              </span>
              <span className="parts-tray__name">{device.name}</span>
              <span className={`pill pill--label parts-tray__kind parts-tray__kind--${device.kind}`}>
                {t(`deviceKind.${device.kind}`)}
              </span>
              <span className="parts-tray__state">
                {wrong ? (
                  <span className="parts-tray__badge is-wrong">✕<span className="visually-hidden"> {t('sim.wrongPlace')}</span></span>
                ) : left > 0 ? (
                  device.quantity > 1 || !onBoard ? <span>{t('sim.trayLeft', { n: left })}</span> : null
                ) : (
                  <span className="parts-tray__badge is-ok">✓<span className="visually-hidden"> {t('sim.onBoard')}</span></span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
