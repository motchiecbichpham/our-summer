import { Link } from 'react-router'
import { Icon } from '../ui'
import { mainNavItems, type NavItem } from './navItems'

type MainNavProps = {
  items?: NavItem[]
  activeId: string
  className?: string
}

/** Main sections. Sections with a route are links; the rest are "Coming soon". */
export function MainNav({ items = mainNavItems, activeId, className = '' }: MainNavProps) {
  return (
    <nav className={`nav ${className}`.trim()} aria-label="Main">
      {items.map((item) => {
        const active = item.id === activeId
        const classes = `nav__item ${active ? 'btn--pop is-active' : ''}`.trim()
        const content = (
          <>
            <Icon name={item.icon} size={17} />
            <span>{item.label}</span>
          </>
        )
        return item.to ? (
          <Link key={item.id} to={item.to} className={classes} aria-current={active ? 'page' : undefined}>
            {content}
          </Link>
        ) : (
          <button key={item.id} type="button" className={classes} title="Coming soon">
            {content}
          </button>
        )
      })}
    </nav>
  )
}
