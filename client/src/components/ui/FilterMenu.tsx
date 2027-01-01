import { useEffect, useId, useRef, useState } from 'react'
import { Icon, type IconName } from './Icon'
import { type PillTone } from './Pill'

export type FilterOption = {
  value: string
  label: string
  swatch?: { tone: PillTone; symbol: string }
}

type FilterOptionsProps = {
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
  autoFocusFirst?: boolean
}

export function FilterOptions({ options, selected, onToggle, autoFocusFirst }: FilterOptionsProps) {
  return (
    <ul className="filter-options">
      {options.map((option, i) => (
        <li key={option.value}>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              autoFocus={autoFocusFirst && i === 0}
            />
            {option.swatch && (
              <span className={`filter-option__swatch pill--${option.swatch.tone}`} aria-hidden="true">
                {option.swatch.symbol}
              </span>
            )}
            <span>{option.label}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}

type FilterMenuProps = {
  icon?: IconName
  label: string
  activeLabel: string
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
}

export function FilterMenu({ icon, label, activeLabel, options, selected, onToggle }: FilterMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const active = selected.length > 0

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="filter-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`control filter-menu__btn ${active ? 'is-active' : ''} ${open ? 'is-open' : ''}`.trim()}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {icon && (
          <span className="filter-menu__lead">
            <Icon name={icon} size={22} stroke={2.5} />
          </span>
        )}
        <span>{active ? activeLabel : label}</span>
        <span className="filter-menu__chev">
          <Icon name="chevronDown" size={14} stroke={2.2} />
        </span>
      </button>
      {open && (
        <div id={panelId} className="filter-menu__panel" role="group" aria-label={label}>
          <FilterOptions options={options} selected={selected} onToggle={onToggle} autoFocusFirst />
        </div>
      )}
    </div>
  )
}
