import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { fetchHubCategories, fetchHubDevice } from '../api/deviceHub'
import { type HubCategory, type HubDeviceDetail } from '../api/types'
import { HubStage } from '../components/hub/HubStage'
import { PageShell } from '../components/layout'
import { useI18n } from '../i18n'

type Loaded = { status: 'error' } | { status: 'loaded'; categories: HubCategory[] }

export function DeviceHubPage() {
  const { t, lang } = useI18n()
  const [params, setParams] = useSearchParams()
  const [attempt, setAttempt] = useState(0)
  const [lists, setLists] = useState<Record<string, Loaded>>({})
  const [details, setDetails] = useState<Record<string, HubDeviceDetail | 'failed'>>({})
  const listKey = `${lang}:${attempt}`
  const drawerRef = useRef<HTMLElement>(null)
  const list: Loaded | undefined = lists[listKey]

  useEffect(() => {
    const controller = new AbortController()
    fetchHubCategories(lang, controller.signal)
      .then((categories) => setLists((prev) => ({ ...prev, [listKey]: { status: 'loaded', categories } })))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setLists((prev) => ({ ...prev, [listKey]: { status: 'error' } }))
      })
    return () => controller.abort()
  }, [lang, listKey])

  const categories = list?.status === 'loaded' ? list.categories : []
  const devices = categories.flatMap((c) => c.devices)
  const wanted = params.get('device')
  const selected = devices.find((d) => d.slug === wanted) ?? devices[0] ?? null
  const selectedSlug = selected?.slug ?? null
  const detailKey = selectedSlug ? `${lang}:${selectedSlug}` : null
  const detail = detailKey ? details[detailKey] : undefined
  const needsDetail = detailKey !== null && detail === undefined

  useEffect(() => {
    if (!needsDetail || !selectedSlug || !detailKey) return
    const controller = new AbortController()
    fetchHubDevice(selectedSlug, lang, controller.signal)
      .then((device) => setDetails((prev) => ({ ...prev, [detailKey]: device })))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error(err)
        setDetails((prev) => ({ ...prev, [detailKey]: 'failed' }))
      })
    return () => controller.abort()
  }, [needsDetail, selectedSlug, detailKey, lang])

  const loaded = list?.status === 'loaded'
  useEffect(() => {
    const drawer = drawerRef.current
    const active = drawer?.querySelector<HTMLElement>('.hub__item.is-active')
    if (!drawer || !active || drawer.scrollHeight <= drawer.clientHeight) return
    drawer.scrollTop = active.offsetTop - 80
  }, [loaded])

  const select = (slug: string) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('device', slug)
        return next
      },
      { replace: true },
    )
  }

  const countKey = new Intl.PluralRules(lang).select(devices.length) === 'one' ? 'hub.count_one' : 'hub.count_other'

  return (
    <PageShell activeNavId="hub">
      <main className="home-body">
        <div className="page-container">
          <header className="page-head hub-head">
            <h1 className="title page-head__title">{t('hub.heading')}</h1>
            <p className="hub-head__intro">
              {t('hub.intro')}
              {list?.status === 'loaded' && <span className="hub-head__count">{t(countKey, { count: devices.length })}</span>}
            </p>
          </header>

          {!list && <p className="hub-status" role="status">{t('hub.loading')}</p>}
          {list?.status === 'error' && (
            <div className="hub-status" role="alert">
              <p>{t('hub.errorBody')}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setAttempt((n) => n + 1)}>
                {t('hub.retry')}
              </button>
            </div>
          )}
          {list?.status === 'loaded' && devices.length === 0 && <p className="hub-status">{t('hub.empty')}</p>}

          {selected && (
            <div className="hub">
              <nav ref={drawerRef} className="hub__drawer" aria-label={t('hub.categories')}>
                {categories.map((category) => (
                  <section key={category.slug} className="hub__group" aria-labelledby={`hub-cat-${category.slug}`}>
                    <h2 id={`hub-cat-${category.slug}`} className="hub__group-title">
                      {category.name} <span className="hub__group-count">{category.devices.length}</span>
                    </h2>
                    <ul className="hub__list">
                      {category.devices.map((device) => {
                        const active = device.slug === selected.slug
                        return (
                          <li key={device.slug}>
                            <button
                              type="button"
                              className={`hub__item ${active ? 'is-active' : ''}`.trim()}
                              aria-current={active ? 'true' : undefined}
                              onClick={() => select(device.slug)}
                            >
                              <span className="hub__item-name">{device.name}</span>
                              <span className="hub__item-role">{device.role}</span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))}
              </nav>

              <div className="hub__main">
                <HubStage
                  device={detail && detail !== 'failed' ? detail : null}
                  name={selected.name}
                  failed={detail === 'failed'}
                />
                <article className="device-spec">
                  <div className="device-spec__title">
                    <span className="eyebrow">{categories.find((c) => c.devices.includes(selected))?.name}</span>
                    <h2 className="device-spec__name">{selected.name}</h2>
                  </div>
                  <dl className="device-spec__list">
                    <dt>{t('hub.role')}</dt>
                    <dd>{selected.role}</dd>
                    <dt>{t('hub.modelledOn')}</dt>
                    <dd>{selected.modelledOn}</dd>
                  </dl>
                </article>
              </div>
            </div>
          )}
        </div>
      </main>
    </PageShell>
  )
}
