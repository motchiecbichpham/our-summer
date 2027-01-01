import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'

type Theme = 'light' | 'dark'
const STORAGE_KEY = 'our-summer:theme'

function initialTheme(): Theme {
  const fromDom = document.documentElement.dataset.theme
  if (fromDom === 'light' || fromDom === 'dark') return fromDom
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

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
    // Private windows may refuse storage; the choice then lasts for this page only.
    }
  }

  return (
    <button
      type="button"
      className="control theme-btn"
      onClick={toggle}
      aria-label={t(next === 'dark' ? 'theme.toDark' : 'theme.toLight')}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={22} stroke={2.5} />
    </button>
  )
}
