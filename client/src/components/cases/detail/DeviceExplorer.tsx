import { useEffect, useRef, useState } from 'react'
import { type CaseStudyDetailDevice } from '../../../api/types'
import { useI18n, type MessageKey } from '../../../i18n'
import { SIDES, hasDeviceModel, hasKitModels, type Angle, type Side } from '../../../three/kitSlugs'
// `import type` (not `import { type … }`) so the three.js chunk isn't pulled in before it's needed.
import type { KitViewer } from '../../../three/KitViewer'
import { deviceKinds, deviceLabel } from '../caseStudyDisplay'

type DeviceExplorerProps = {
  devices: CaseStudyDetailDevice[]
  kitSlug: string | null
  /** e.g. "CircuitMess Butter Bot" */
  kitName: string | null
}

type StageStatus = 'idle' | 'loading' | 'ready' | 'failed'

const THUMB = { width: 320, height: 240 }
const SIDE_SIZE = 260
const SIDE_YAW: Record<Side, [number, number]> = {
  front: [0, 0.08],
  right: [Math.PI / 2, 0.08],
  back: [Math.PI, 0.08],
  left: [-Math.PI / 2, 0.08],
  top: [0.0001, Math.PI / 2 - 0.002],
  bottom: [0.0001, -Math.PI / 2 + 0.002],
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * "Meet the devices": a design sheet per device. The selected device spins in 3D next to its spec,
 * with all six sides below and a grid of every device in the case. The 3D chunk loads when the
 * section comes near the screen.
 */
export function DeviceExplorer({ devices, kitSlug, kitName }: DeviceExplorerProps) {
  const { t } = useI18n()
  const viewRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<KitViewer | null>(null)
  const [status, setStatus] = useState<StageStatus>('idle')
  const [selected, setSelected] = useState(devices[0]?.slug ?? '')
  const [spinning, setSpinning] = useState(() => !prefersReducedMotion())
  const [angle, setAngle] = useState<Angle>('frontRight')
  const [themeVersion, setThemeVersion] = useState(0)
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const [sides, setSides] = useState<{ key: string; urls: (string | null)[] }>({ key: '', urls: [] })

  const withModels = hasKitModels(kitSlug)
  const ready = status === 'ready'
  const device = devices.find((d) => d.slug === selected) ?? devices[0]
  const selectedHasModel = !!device && hasDeviceModel(kitSlug, device.slug)
  const sidesKey = `${device?.slug}:${themeVersion}`

  // Load the 3D chunk only when the section gets close to the screen.
  useEffect(() => {
    const view = viewRef.current
    if (!withModels || !kitSlug || !view) return
    let cancelled = false
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setStatus('loading')
        try {
          const { createKitViewer } = await import('../../../three')
          if (cancelled) return
          viewerRef.current = createKitViewer(view, kitSlug, {
            reducedMotion: prefersReducedMotion(),
            onAngle: setAngle,
            onThemeChange: () => setThemeVersion((v) => v + 1),
          })
          setStatus('ready')
        } catch (err) {
          console.error(err)
          if (!cancelled) setStatus('failed')
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(view)
    return () => {
      cancelled = true
      observer.disconnect()
      viewerRef.current?.dispose()
      viewerRef.current = null
    }
  }, [withModels, kitSlug])

  // Show the selected device in the live view.
  useEffect(() => {
    if (ready && device) viewerRef.current?.showDevice(device.slug)
  }, [ready, device])

  // Draw the grid thumbnails, one per frame so the page stays responsive. Redrawn after a theme change.
  useEffect(() => {
    if (!ready) return
    let cancelled = false
    const queue = devices.filter((d) => hasDeviceModel(kitSlug, d.slug))
    let i = 0
    const next = () => {
      if (cancelled || i >= queue.length) return
      const slug = queue[i++].slug
      const url = viewerRef.current?.snapshot(slug, THUMB.width, THUMB.height)
      if (url) setThumbs((prev) => ({ ...prev, [slug]: url }))
      timer = window.setTimeout(next, 16)
    }
    let timer = window.setTimeout(next, 16)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [ready, devices, kitSlug, themeVersion])

  // The six sides of the selected device.
  useEffect(() => {
    if (!ready || !device || !hasDeviceModel(kitSlug, device.slug)) return
    let cancelled = false
    const urls: (string | null)[] = []
    let i = 0
    const next = () => {
      if (cancelled || i >= SIDES.length) return
      const [yaw, pitch] = SIDE_YAW[SIDES[i++]]
      urls.push(viewerRef.current?.snapshot(device.slug, SIDE_SIZE, SIDE_SIZE, yaw, pitch) ?? null)
      setSides({ key: sidesKey, urls: [...urls] })
      timer = window.setTimeout(next, 30)
    }
    let timer = window.setTimeout(next, 30)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [ready, device, kitSlug, sidesKey])

  const select = (slug: string) => {
    setSelected(slug)
    // On small screens the view is above the grid: bring it back into sight.
    viewRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' })
  }
  const toggleSpin = () => {
    const next = !spinning
    setSpinning(next)
    viewerRef.current?.setSpin(next)
  }
  const jump = (side: Side) => {
    setSpinning(false)
    viewerRef.current?.jumpTo(side)
  }

  if (!device) return null
  const kind = deviceKinds[device.kind]
  const showView = withModels && status !== 'failed'
  const sideUrls = sides.key === sidesKey ? sides.urls : []

  return (
    <div className="device-explorer">
      <div className={`device-sheet ${showView ? '' : 'device-sheet--no-view'}`.trim()}>
        {showView && (
          <div className="device-view" ref={viewRef} role="group" aria-label={t('stage.label')}>
            {!ready && <p className="device-view__message">{t('stage.loading')}</p>}
            {ready && !selectedHasModel && <p className="device-view__message">{t('stage.noModel')}</p>}
            {ready && selectedHasModel && (
              <>
                <p className="device-view__label" aria-live="polite">
                  <small>{kitName}</small>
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
        )}

        <article className="device-spec">
          <div className="device-spec__title" aria-live="polite">
            {kitName && <p className="eyebrow">{t('cases.kit', { name: kitName })}</p>}
            <h3 className="device-spec__name">{device.name}</h3>
            <span className={`device-tag pill--${kind.tone}`}>
              <span aria-hidden="true">{kind.symbol}</span> {t(kind.labelKey)}
            </span>
          </div>
          <dl className="device-spec__list">
            <dt>{t('detail.devWhat')}</dt>
            <dd>{device.shortDescription}</dd>
            <dt>{t('detail.devCount')}</dt>
            <dd>×{device.quantity}</dd>
          </dl>
          {device.purpose && (
            <div className="device-spec__job">
              <b>{t('detail.devJob')}</b>
              <span>{device.purpose}</span>
            </div>
          )}
        </article>
      </div>

      {status === 'failed' && <p className="kit-stage__unavailable">{t('stage.unavailable')}</p>}

      {ready && selectedHasModel && (
        <ul className="device-sides" aria-label={t('stage.sides')}>
          {SIDES.map((side, i) => {
            const label = t(`stage.angle.${side}` as MessageKey)
            return (
              <li key={side} className="device-sides__item">
                {sideUrls[i] ? (
                  <img src={sideUrls[i] ?? undefined} alt={t('stage.sideAlt', { name: device.name, side: label })} />
                ) : (
                  <span className="device-sides__placeholder" />
                )}
                <span>{label}</span>
              </li>
            )
          })}
        </ul>
      )}

      <ul className="device-grid" aria-label={t('detail.deviceList')}>
        {devices.map((d) => {
          const k = deviceKinds[d.kind]
          const thumb = thumbs[d.slug]
          return (
            <li key={d.slug}>
              <button
                type="button"
                className="device-tile"
                aria-pressed={d.slug === device.slug}
                onClick={() => select(d.slug)}
              >
                <span className="device-tile__img">
                  {thumb ? (
                    <img src={thumb} alt={t('stage.thumbAlt', { name: d.name })} />
                  ) : hasDeviceModel(kitSlug, d.slug) && status !== 'failed' ? (
                    <em>{t('stage.drawing')}</em>
                  ) : (
                    <span className={`device-tile__swatch pill--${k.tone}`} aria-hidden="true">
                      {k.symbol}
                    </span>
                  )}
                </span>
                <b className="device-tile__name">{deviceLabel(d)}</b>
                <span className={`device-tag pill--${k.tone}`}>{t(k.labelKey)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
