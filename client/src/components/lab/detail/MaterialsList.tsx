import { useState } from 'react'
import { type ExperimentDetailMaterial, type MaterialKind, type MaterialView } from '../../../api/types'
import { useI18n, type MessageKey } from '../../../i18n'
import { amountText, materialKinds, splitMaterials } from '../labDisplay'

const columns: { kind: MaterialKind; titleKey: MessageKey }[] = [
  { kind: 'ingredient', titleKey: 'experiment.ingredients' },
  { kind: 'equipment', titleKey: 'experiment.equipment' },
]

export const materialViews = [
  { id: 'front-right', labelKey: 'material.view.frontRight' },
  { id: 'back-right', labelKey: 'material.view.backRight' },
  { id: 'back-left', labelKey: 'material.view.backLeft' },
  { id: 'front-left', labelKey: 'material.view.frontLeft' },
  { id: 'top', labelKey: 'material.view.top' },
  { id: 'bottom', labelKey: 'material.view.bottom' },
] as const satisfies readonly { id: MaterialView; labelKey: MessageKey }[]

export function MaterialsList({ materials }: { materials: ExperimentDetailMaterial[] }) {
  const { t } = useI18n()
  const { ingredients, equipment } = splitMaterials(materials)
  const byKind = { ingredient: ingredients, equipment }

  return (
    <div className="experiment__materials">
      {columns.map(({ kind, titleKey }) => {
        const list = byKind[kind]
        if (list.length === 0) return null
        return (
          <div key={kind} className="experiment__material-group">
            <h3 className="experiment__material-title">{t(titleKey)}</h3>
            <ul className="experiment__material-list">
              {list.map((m) =>
                m.images.length > 0 ? (
                  <MaterialCard key={m.slug} material={m} />
                ) : (
                  <MaterialRow key={m.slug} material={m} />
                ),
              )}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function MaterialRow({ material: m }: { material: ExperimentDetailMaterial }) {
  const { t, lang } = useI18n()
  const mark = materialKinds[m.kind]
  const amount = amountText(m, t, lang)
  return (
    <li className="experiment__material">
      <span className={`experiment__material-mark pill--${mark.tone}`} aria-hidden="true">
        {mark.symbol}
      </span>
      <span className="experiment__material-name">{m.name}</span>
      {amount && <span className="experiment__material-amount">{amount}</span>}
    </li>
  )
}

function MaterialCard({ material: m }: { material: ExperimentDetailMaterial }) {
  const { t, lang } = useI18n()
  const amount = amountText(m, t, lang)
  const [view] = useState<MaterialView>(m.images[0].view)
  const image = m.images.find((i) => i.view === view) ?? m.images[0]
  const current = materialViews.find((v) => v.id === image.view) ?? materialViews[0]
  const viewLabel = t(current.labelKey)

  return (
    <li className="material-card">
      <div className="material-card__stage">
        <span className="material-card__view-name">{viewLabel}</span>
        <img
          className="material-card__image"
          src={image.url}
          alt={t('material.viewAlt', { name: m.name, view: viewLabel })}
        />
      </div>
      <div className="material-card__meta">
        <span className="material-card__name">{m.name}</span>
        {amount && <span className="material-card__amount">{amount}</span>}
      </div>
      {/* <div className="material-card__views" role="group" aria-label={t('material.views', { name: m.name })}>
        {m.images.map((i) => materialViews.find((v) => v.id === i.view) ?? materialViews[0]).map((v, n) => (
          <button
            key={v.id}
            type="button"
            className="material-card__view"
            aria-pressed={v.id === image.view}
            aria-label={t(v.labelKey)}
            title={t(v.labelKey)}
            onClick={() => setView(v.id)}
          >
            <img src={m.images[n].url} alt="" loading="lazy" />
          </button>
        ))}
      </div> */}
    </li>
  )
}
