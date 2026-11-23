import { type LabItem } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { materialKinds } from '../labDisplay'

export type ItemTip = {
  item: LabItem
  name: string
  measure: string | null
  contents: { text: string; wrong: boolean }[] | null
  place: string
}

/** Name and kind, what it is, its measure or contents, and its place. Never whether it is needed. */
export function ItemTipBody({ tip }: { tip: ItemTip }) {
  const { t } = useI18n()
  const kind = materialKinds[tip.item.kind]
  return (
    <>
      <p className="device-tooltip__head">
        <span className="device-tooltip__name">{tip.name}</span>
        <span className="item-tooltip__kind">
          <span aria-hidden="true">{kind.symbol}</span> {t(kind.labelKey)}
        </span>
      </p>
      <p className="item-tooltip__what">
        <span className="visually-hidden">{t('labTip.whatItIs')}: </span>
        {tip.item.description}
      </p>
      {tip.measure && <p>{t('labTip.measuredWith', { name: tip.measure })}</p>}
      {tip.contents && (
        <div className="device-tooltip__state">
          <p className="eyebrow">{t('labTip.contents')}</p>
          {tip.contents.length === 0 ? (
            <p>{t('labSteps.empty')}</p>
          ) : (
            <ul className="item-tooltip__contents">
              {tip.contents.map((line) => (
                <li key={line.text} className={line.wrong ? 'is-wrong' : undefined}>
                  {line.text}
                  {line.wrong && (
                    <>
                      {' '}
                      <span aria-hidden="true">✕</span>
                      <span className="visually-hidden"> {t('labSteps.wrong')}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="item-tooltip__place">{tip.place}</p>
    </>
  )
}

export function ItemTooltip({ tip, at }: { tip: ItemTip | null; at: { x: number; y: number } | null }) {
  return (
    <div
      id="lab-item-tooltip"
      role="tooltip"
      className="device-tooltip item-tooltip"
      hidden={!tip || !at}
      style={at ? { left: at.x, top: at.y } : undefined}
    >
      {tip && <ItemTipBody tip={tip} />}
    </div>
  )
}
