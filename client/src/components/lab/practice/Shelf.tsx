import { type PointerEvent as ReactPointerEvent } from 'react'
import { type LabItem } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { materialKinds } from '../labDisplay'

export type ShelfTile = { item: LabItem; left: number; inUse: boolean }

type ShelfProps = {
  tiles: ShelfTile[]
  thumbs: Record<string, string>
  /** The substance in hand, shown pressed. */
  hand: string | null
  onPress: (slug: string, e: ReactPointerEvent<HTMLButtonElement>) => void
  onOpen: (slug: string, tile: HTMLElement) => void
  onHover: (slug: string | null, tile: HTMLElement | null, immediate: boolean) => void
}

/** Every item given for the experiment: substances first, then tools (the order of the shelf rows). */
export function Shelf(props: ShelfProps) {
  const { t } = useI18n()
  return (
    <section className="shelf" aria-label={t('labPractice.shelfLabel')} data-lab-key="shelf">
      <ul className="shelf__list">
        {props.tiles.map(({ item, left, inUse }) => {
          const kind = materialKinds[item.kind]
          return (
            <li key={item.slug}>
              <button
                type="button"
                className={`shelf__tile ${inUse && left === 0 ? 'is-used' : ''} ${props.hand === item.slug ? 'is-in-hand' : ''}`.trim()}
                data-lab-shelf={item.slug}
                aria-pressed={props.hand === item.slug ? true : undefined}
                aria-describedby="lab-item-tooltip"
                onPointerDown={(e) => e.button === 0 && props.onPress(item.slug, e)}
                onClick={(e) => props.onOpen(item.slug, e.currentTarget)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && props.onHover(item.slug, e.currentTarget, false)}
                onPointerLeave={() => props.onHover(null, null, false)}
                onFocus={(e) => props.onHover(item.slug, e.currentTarget, true)}
                onBlur={() => props.onHover(null, null, false)}
              >
                <span className={`shelf__thumb shelf__thumb--${item.kind}`} aria-hidden="true">
                  {props.thumbs[item.slug] ? <img src={props.thumbs[item.slug]} alt="" draggable={false} /> : kind.symbol}
                </span>
                <span className="shelf__name">{item.name}</span>
                <span className={`shelf__kind shelf__kind--${item.kind}`}>
                  <span aria-hidden="true">{kind.symbol}</span> {t(kind.labelKey)}
                </span>
                {item.quantity > 1 && left > 0 && <span className="shelf__left">×{left}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
