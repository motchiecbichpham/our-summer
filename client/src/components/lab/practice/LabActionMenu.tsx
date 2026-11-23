import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '../../../i18n'

export type LabMenuItem = { id: string; label: string }

type Mode =
  | { kind: 'menu'; items: LabMenuItem[] }
  | { kind: 'pick'; label: string; targets: LabMenuItem[]; empty: string }
  | { kind: 'stepper'; label: string; amount: string }

type LabActionMenuProps = {
  title: string
  /** The item's tooltip, shown at the top of the menu (so a tap shows it too). */
  tip?: ReactNode
  at: { x: number; y: number }
  up?: boolean
  mode: Mode
  onChoose: (id: string) => void
  onTargetFocus: (key: string | null) => void
  onMore: () => void
  onClose: () => void
}

/**
 * The action menu (keyboard and screen readers, and a click on anything): the actions possible right now, then
 * "pick a target", then for a substance the amount stepper (Enter adds one more, Esc is Done).
 */
export function LabActionMenu(props: LabActionMenuProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const { mode } = props

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button[data-first]')?.focus()
  }, [mode.kind])

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && mode.kind === 'menu') props.onClose()
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  })

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      props.onClose()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const buttons = [...(ref.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    buttons[(i + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length]?.focus()
    e.preventDefault()
  }

  const heading = mode.kind === 'menu' ? props.title : mode.label

  return (
    <div
      ref={ref}
      className={`action-menu lab-menu ${props.up ? 'action-menu--up' : ''}`.trim()}
      style={{ left: props.at.x, top: props.at.y }}
      onKeyDown={onKeyDown}
      role={mode.kind === 'menu' ? 'menu' : 'dialog'}
      aria-label={heading}
    >
      {mode.kind === 'menu' && props.tip && <div className="lab-menu__tip">{props.tip}</div>}
      <p className="action-menu__title">{heading}</p>
      {mode.kind === 'menu' && (
        <ul className="action-menu__list">
          {mode.items.map((item, i) => (
            <li key={item.id} role="none">
              <button
                type="button"
                role="menuitem"
                data-first={i === 0 ? '' : undefined}
                className="action-menu__item"
                onClick={() => props.onChoose(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {mode.kind === 'pick' && (
        <ul className="action-menu__list">
          {mode.targets.length === 0 && <li className="action-menu__none">{mode.empty}</li>}
          {mode.targets.map((target, i) => (
            <li key={target.id}>
              <button
                type="button"
                data-first={i === 0 ? '' : undefined}
                className="action-menu__item is-free"
                onClick={() => props.onChoose(target.id)}
                onFocus={() => props.onTargetFocus(target.id)}
                onBlur={() => props.onTargetFocus(null)}
              >
                {target.label}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              data-first={mode.targets.length === 0 ? '' : undefined}
              className="action-menu__item action-menu__cancel"
              onClick={props.onClose}
            >
              {t('labMenu.cancel')}
            </button>
          </li>
        </ul>
      )}
      {mode.kind === 'stepper' && (
        <div className="amount-stepper">
          <p className="amount-stepper__amount" role="status">{mode.amount}</p>
          <div className="amount-stepper__actions">
            <button type="button" data-first="" className="btn btn--pop amount-stepper__more" onClick={props.onMore}>
              {t('labStepper.more')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={props.onClose}>
              {t('labStepper.done')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
