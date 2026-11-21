import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'

type Theme = 'light' | 'dark'
const STORAGE_KEY = 'our-summer:theme'

function initialTheme(): Theme {
  // index.html sets data-theme from storage before React loads
  const fromDom = document.documentElement.dataset.theme
  if (fromDom === 'light' || fromDom === 'dark') return fromDom
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Icon-only light/dark switch. Follows the OS until the student picks a theme. */
export function ThemeToggle() {
  const { t } = useI18n()
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      className="control theme-btn"
      onClick={toggle}
      aria-label={t(next === 'dark' ? 'theme.toDark' : 'theme.toLight')}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
    </button>
  )
}
