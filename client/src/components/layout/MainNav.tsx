import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'
import { mainNavItems, type NavItem } from './navItems'

type MainNavProps = {
  items?: NavItem[]
  activeId: string
  className?: string
}

export function MainNav({ items = mainNavItems, activeId, className = '' }: MainNavProps) {
  const { t } = useI18n()
  return (
    <nav className={`nav ${className}`.trim()} aria-label={t('nav.main')}>
      {items.map((item) => {
        const active = item.id === activeId
        const classes = `nav__item ${active ? 'is-active' : ''}`.trim()
        const content = (
          <>
            <Icon name={item.icon} size={25} stroke={2.5} />
            <span>{t(item.labelKey)}</span>
          </>
        )
        return item.to ? (
          <Link
            key={item.id}
            to={item.to}
            className={classes}
            aria-current={active ? 'page' : undefined}
            data-tour={item.tour}
          >
            {content}
          </Link>
        ) : (
          <button key={item.id} type="button" className={classes} title={t('nav.comingSoon')}>
            {content}
          </button>
        )
      })}
    </nav>
  )
}
