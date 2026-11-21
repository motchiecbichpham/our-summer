import { useEffect, useRef, useState } from 'react'
import { languages, useI18n, type LangCode } from '../../i18n'
import { Icon } from '../ui'

/** Language picker. Switches the interface language and remembers the choice. */
export function LanguageMenu() {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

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

  const choose = (code: LangCode) => {
    setLang(code)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const current = languages.find((l) => l.code === lang) ?? languages[0]

  return (
    <div className="lang" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`control lang__btn ${open ? 'is-open' : ''}`.trim()}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('lang.current', { name: current.name })}
        onClick={() => setOpen(!open)}
      >
        <Icon name="globe" />
        <span className="lang__code">{lang.toUpperCase()}</span>
        <span className="lang__chev">
          <Icon name="chevronDown" size={14} stroke={2.2} />
        </span>
      </button>
      {open && (
        <ul className="lang__menu" role="menu" aria-label={t('lang.menu')}>
          {languages.map((l) => (
            <li key={l.code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.code === lang}
                className={`lang__item ${l.code === lang ? 'is-current' : ''}`.trim()}
                onClick={() => choose(l.code)}
                autoFocus={l.code === lang}
              >
                <span>{l.name}</span>
                <span className="lang__item-code">{l.code.toUpperCase()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
