import { useEffect, useRef, type KeyboardEvent } from 'react'
import { useI18n } from '../../i18n'

export type MenuItem = { id: string; label: string }
export type TargetItem = { key: string; label: string; free: boolean }

type ActionMenuProps = {
  title: string
  at: { x: number; y: number }
  /** Opens above `at` (from the tray) instead of below it */
  up?: boolean
  /** The actions, or null while picking a target */
  items: MenuItem[] | null
  /** "Pick a target" mode: the action's label and the possible targets */
  pick: { label: string; targets: TargetItem[] } | null
  onChoose: (id: string) => void
  onPick: (key: string) => void
  onTargetFocus: (key: string | null) => void
  onClose: () => void
}

/** The actions possible for a part right now, then "pick a target" for those that need one. */
export function ActionMenu(props: ActionMenuProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const mode = props.pick ? 'pick' : 'menu'

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button[data-first]')?.focus()
  }, [mode])

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      // A click outside closes the menu, but not while picking: then the board picks the target.
      if (!props.pick && ref.current && !ref.current.contains(e.target as Node)) props.onClose()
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

  return (
    <div
      ref={ref}
      className={`action-menu ${props.up ? 'action-menu--up' : ''}`.trim()}
      style={{ left: props.at.x, top: props.at.y }}
      onKeyDown={onKeyDown}
      role={props.pick ? 'dialog' : 'menu'}
      aria-label={props.pick ? t('menu.pick', { action: props.pick.label }) : props.title}
    >
      <p className="action-menu__title">{props.pick ? t('menu.pick', { action: props.pick.label }) : props.title}</p>
      {props.pick ? (
        <ul className="action-menu__list">
          {props.pick.targets.map((target, i) => (
            <li key={target.key}>
              <button
                type="button"
                data-first={i === 0 ? '' : undefined}
                className={`action-menu__item ${target.free ? 'is-free' : 'is-taken'}`}
                onClick={() => props.onPick(target.key)}
                onFocus={() => props.onTargetFocus(target.key)}
                onBlur={() => props.onTargetFocus(null)}
              >
                {target.free ? target.label : t('menu.taken', { label: target.label })}
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="action-menu__item action-menu__cancel" onClick={props.onClose}>
              {t('menu.cancel')}
            </button>
          </li>
        </ul>
      ) : props.items && props.items.length > 0 ? (
        <ul className="action-menu__list">
          {props.items.map((item, i) => (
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
      ) : (
        <p className="action-menu__none">
          {t('menu.none')}{' '}
          <button type="button" data-first="" className="btn btn--ghost" onClick={props.onClose}>
            {t('menu.cancel')}
          </button>
        </p>
      )}
    </div>
  )
}
