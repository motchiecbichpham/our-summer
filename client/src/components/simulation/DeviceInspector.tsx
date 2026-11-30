import { useEffect, useRef, useState } from 'react'
import { type SessionDevice } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import { SIDES, type Angle, type Side } from '../../three/kitSlugs'
import type { KitViewer } from '../../three/KitViewer'
import { deviceKinds } from '../caseStudies/caseStudyDisplay'

type DeviceInspectorProps = {
  kitSlug: string
  device: SessionDevice | null
  onClose: () => void
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function DeviceInspector({ kitSlug, device, onClose }: DeviceInspectorProps) {
  const { t } = useI18n()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<KitViewer | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [angle, setAngle] = useState<Angle>('frontRight')
  const [spinning, setSpinning] = useState(false)
  const open = !!device

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const view = viewRef.current
    if (!open || !view) return
    let cancelled = false
    void (async () => {
      try {
        const { createKitViewer } = await import('../../three')
        if (cancelled) return
        const viewer = await createKitViewer(view, kitSlug, { reducedMotion: prefersReducedMotion(), wheelZoom: true, onAngle: setAngle })
        if (cancelled) {
          viewer.dispose()
          return
        }
        viewerRef.current = viewer
        setSpinning(false)
        setReady(true)
      } catch (err) {
        console.error(err)
        if (!cancelled) setFailed(true)
      }
    })()
    return () => {
      cancelled = true
      viewerRef.current?.dispose()
      viewerRef.current = null
      setReady(false)
      setFailed(false)
    }
  }, [open, kitSlug])

  useEffect(() => {
    if (ready && device) viewerRef.current?.showDevice(device.slug)
  }, [ready, device])

  const toggleSpin = () => {
    const next = !spinning
    setSpinning(next)
    viewerRef.current?.setSpin(next)
  }
  const jump = (side: Side) => {
    setSpinning(false)
    viewerRef.current?.jumpTo(side)
  }

  const kind = device ? deviceKinds[device.kind] : null

  return (
    <dialog
      ref={dialogRef}
      className="sim-dialog inspector"
      onClose={onClose}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return
        const r = e.currentTarget.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose()
      }}
      aria-labelledby="inspector-title"
    >
      {device && kind && (
        <>
          <div className="inspector__head">
            <h2 id="inspector-title" className="inspector__name">{t('sim.inspectTitle', { name: device.name })}</h2>
            <span className={`device-tag pill--${kind.tone}`}>
              <span aria-hidden="true">{kind.symbol}</span> {t(kind.labelKey)}
            </span>
          </div>
          <div className="device-view inspector__view" ref={viewRef} role="group" aria-label={t('stage.label')}>
            {!ready && <p className="device-view__message">{failed ? t('stage.unavailable') : t('stage.loading')}</p>}
            {ready && (
              <>
                <p className="device-view__label" aria-live="polite">
                  <small>{device.name}</small>
                  <b>{t(`stage.angle.${angle}` as MessageKey)}</b>
                </p>
                <div className="device-view__tools">
                  <button type="button" className="tool-btn" aria-pressed={spinning} onClick={toggleSpin}>
                    {spinning ? `⏸ ${t('stage.pause')}` : `▶ ${t('stage.spin')}`}
                  </button>
                  <button type="button" className="tool-btn" onClick={() => viewerRef.current?.resetCamera()}>
                    ⌖ {t('stage.reset')}
                  </button>
                </div>
                <div className="device-view__sides">
                  {SIDES.map((side) => (
                    <button key={side} type="button" className="tool-btn tool-btn--small" onClick={() => jump(side)}>
                      {t(`stage.angle.${side}` as MessageKey)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <p className="inspector__hint">{t('sim.closeUpHint')}</p>
          {device.purpose && (
            <div className="device-spec__job">
              <b>{t('detail.devJob')}</b>
              <span>{device.purpose}</span>
            </div>
          )}
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            {t('output.close')}
          </button>
        </>
      )}
    </dialog>
  )
}
