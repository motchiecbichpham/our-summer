import { useEffect, useRef, useState } from 'react';
import { type CaseStudyDetailDevice } from '../../../api/types';
import { useI18n, type MessageKey } from '../../../i18n';
import { SIDES, hasDeviceModel, hasKitModels, type Angle, type Side } from '../../../three/kitSlugs';
import type { KitViewer } from '../../../three/KitViewer';
import { deviceKinds, deviceLabel } from '../caseStudyDisplay';

type DeviceExplorerProps = {
  devices: CaseStudyDetailDevice[]
  kitSlug: string | null
  kitName: string | null
}

type StageStatus = 'idle' | 'loading' | 'ready' | 'failed'

const THUMB = { width: 320, height: 240 }

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function DeviceExplorer({ devices, kitSlug, kitName }: DeviceExplorerProps) {
  const { t } = useI18n()
  const viewRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<KitViewer | null>(null)
  const [status, setStatus] = useState<StageStatus>('idle')
  const [selected, setSelected] = useState(devices[0]?.slug ?? '')
  const [spinning, setSpinning] = useState(false)
  const [angle, setAngle] = useState<Angle>('frontRight')
  const [themeVersion, setThemeVersion] = useState(0)
  const [thumbs, setThumbs] = useState<Record<string, string>>({})

  const withModels = hasKitModels(kitSlug)
  const ready = status === 'ready'
  const device = devices.find((d) => d.slug === selected) ?? devices[0]
  const selectedHasModel = !!device && hasDeviceModel(kitSlug, device.slug)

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
          const viewer = await createKitViewer(view, kitSlug, {
            reducedMotion: prefersReducedMotion(),
            onAngle: setAngle,
            onThemeChange: () => setThemeVersion((v) => v + 1),
          })
          if (cancelled) {
            viewer.dispose()
            return
          }
          viewerRef.current = viewer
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

  useEffect(() => {
    if (ready && device) viewerRef.current?.showDevice(device.slug)
  }, [ready, device])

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

  const select = (slug: string) => {
    setSelected(slug)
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
