import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui'

export type LangCode = 'en' | 'fr' | 'vi'

const languages: { code: LangCode; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'vi', name: 'Tiếng Việt' },
]

const STORAGE_KEY = 'our-summer:lang'

function savedLang(): LangCode {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (languages.some((l) => l.code === value)) return value as LangCode
  } catch {
    // storage unavailable
  }
  return 'en'
}

/** Language picker. Only stores the choice; translations come later. */
export function LanguageMenu() {
  const [lang, setLang] = useState<LangCode>(savedLang)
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
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      // ignore
    }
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
        aria-label={`Language: ${current.name}`}
        onClick={() => setOpen(!open)}
      >
        <Icon name="globe" />
        <span className="lang__code">{lang.toUpperCase()}</span>
        <span className="lang__chev">
          <Icon name="chevronDown" size={14} stroke={2.2} />
        </span>
      </button>
      {open && (
        <ul className="lang__menu" role="menu" aria-label="Language">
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
