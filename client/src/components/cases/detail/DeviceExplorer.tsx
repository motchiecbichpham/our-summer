import { useEffect, useRef, useState } from 'react'
import { type CaseStudyDetailDevice } from '../../../api/types'
import { useI18n, type MessageKey } from '../../../i18n'
import { SIDES, hasKitModels, type Angle, type KitViewId } from '../../../three/kitSlugs'
// `import type` (not `import { type … }`) so the three.js chunk isn't pulled in before it's needed.
import type { KitViewer } from '../../../three/KitViewer'
import { deviceKinds, deviceLabel } from '../caseStudyDisplay'

type DeviceExplorerProps = {
  devices: CaseStudyDetailDevice[]
  kitSlug: string | null
}

type StageStatus = 'idle' | 'loading' | 'ready' | 'failed'

const VIEWS: { id: KitViewId; key: MessageKey }[] = [
  { id: 'kit', key: 'stage.view.kit' },
  { id: 'robot', key: 'stage.view.robot' },
  { id: 'controller', key: 'stage.view.controller' },
  { id: 'panel', key: 'stage.view.panel' },
]

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** "Meet the devices": the kit in 3D (loaded when scrolled into view) and the list of devices. */
export function DeviceExplorer({ devices, kitSlug }: DeviceExplorerProps) {
  const { t } = useI18n()
  const stageRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<KitViewer | null>(null)
  const [status, setStatus] = useState<StageStatus>('idle')
  const [view, setView] = useState<KitViewId>('kit')
  const [spinning, setSpinning] = useState(() => !prefersReducedMotion())
  const [angle, setAngle] = useState<Angle>('front')
  const withModels = hasKitModels(kitSlug)

  // Load the 3D chunk only when the stage gets close to the screen.
  useEffect(() => {
    const stage = stageRef.current
    if (!withModels || !kitSlug || !stage) return
    let cancelled = false

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setStatus('loading')
        try {
          const { createKitViewer } = await import('../../../three')
          if (cancelled) return
          viewerRef.current = createKitViewer(stage, kitSlug, {
            reducedMotion: prefersReducedMotion(),
            onAngle: setAngle,
          })
          setStatus('ready')
        } catch (err) {
          console.error(err)
          if (!cancelled) setStatus('failed')
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(stage)

    return () => {
      cancelled = true
      observer.disconnect()
      viewerRef.current?.dispose()
      viewerRef.current = null
    }
  }, [withModels, kitSlug])

  const showView = (id: KitViewId) => {
    setView(id)
    viewerRef.current?.show(id)
  }
  const toggleSpin = () => {
    const next = !spinning
    setSpinning(next)
    viewerRef.current?.setSpin(next)
  }
  const jump = (side: (typeof SIDES)[number]) => {
    setSpinning(false)
    viewerRef.current?.jumpTo(side)
  }
  const reset = () => viewerRef.current?.resetCamera()

  const stageShown = withModels && status !== 'failed'
  const ready = status === 'ready'

  return (
    <div className="device-explorer">
      {stageShown && (
        <>
          <div className="kit-stage" ref={stageRef} role="group" aria-label={t('stage.label')}>
            {!ready && <p className="kit-stage__loading">{t('stage.loading')}</p>}
            {ready && (
              <>
                <p className="kit-stage__hud" aria-live="polite">
                  <small>{t('stage.angle')}</small>
                  <b>{t(`stage.angle.${angle}` as MessageKey)}</b>
                </p>
                <div className="kit-stage__tools">
                  <button type="button" className="tool-btn" aria-pressed={spinning} onClick={toggleSpin}>
                    {spinning ? `⏸ ${t('stage.pause')}` : `▶ ${t('stage.spin')}`}
                  </button>
                  <button type="button" className="tool-btn" onClick={reset}>
                    ⌖ {t('stage.reset')}
                  </button>
                </div>
                <p className="kit-stage__hint">{t('stage.hint')}</p>
              </>
            )}
          </div>

          <div className="kit-controls">
            <div className="kit-controls__group" role="group" aria-labelledby="kit-show-label">
              <span id="kit-show-label" className="eyebrow">
                {t('stage.show')}
              </span>
              <div className="kit-controls__row">
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className="tool-btn"
                    aria-pressed={view === v.id}
                    disabled={!ready}
                    onClick={() => showView(v.id)}
                  >
                    {t(v.key)}
                  </button>
                ))}
              </div>
            </div>
            <div className="kit-controls__group" role="group" aria-labelledby="kit-jump-label">
              <span id="kit-jump-label" className="eyebrow">
                {t('stage.jump')}
              </span>
              <div className="kit-controls__row">
                {SIDES.map((side) => (
                  <button key={side} type="button" className="tool-btn" disabled={!ready} onClick={() => jump(side)}>
                    {t(`stage.angle.${side}` as MessageKey)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {withModels && status === 'failed' && <p className="kit-stage__unavailable">{t('stage.unavailable')}</p>}

      <ul className="device-list">
        {devices.map((device) => {
          const kind = deviceKinds[device.kind]
          return (
            <li key={device.slug} className="device-card">
              <div className="device-card__top">
                <span className={`device-card__swatch pill--${kind.tone}`} aria-hidden="true">
                  {kind.symbol}
                </span>
                <span className="device-card__name">{deviceLabel(device)}</span>
              </div>
              <span className="device-card__kind">{t(kind.labelKey)}</span>
              <p className="device-card__desc">{device.shortDescription}</p>
              {device.purpose && <p className="device-card__purpose">{device.purpose}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
