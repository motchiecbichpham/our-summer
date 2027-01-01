import { type ReactNode } from 'react'
import { Link } from 'react-router'
import { useSession } from '../../auth/useSession'
import { StarChip } from '../stars/LevelCard'
import { Icon } from '../ui'
import { Brand } from './Brand'
import { LanguageMenu } from './LanguageMenu'
import { NavDrawer } from './NavDrawer'
import { ProfileMenu } from './ProfileMenu'
import { SignInButton } from './SignInButton'
import { ThemeToggle } from './ThemeToggle'

type TopbarProps = {
  activeNavId?: string
  title?: ReactNode
  back?: { to: string; label: string }
  extra?: ReactNode
  withBrand?: boolean
}

/** The header of a page: the menu button (small screens), back or title, then stars, language, theme and account. */
export function Topbar({ activeNavId = 'cases', title, back, extra, withBrand = false }: TopbarProps) {
  const session = useSession()
  return (
    <header className={`topbar ${title ? 'has-title' : ''}`.trim()}>
      <NavDrawer activeId={activeNavId} />
      {withBrand && <Brand />}
      <div className="topbar__lead">
        {back && (
          <Link className="control back-chip" to={back.to}>
            <Icon name="arrowLeft" size={20} stroke={2.5} />
            <span>{back.label}</span>
          </Link>
        )}
        {title}
      </div>
      <div className="topbar__actions">
        {extra}
        <StarChip />
        <LanguageMenu />
        <ThemeToggle />
        {session.status === 'signed-in' ? (
          <ProfileMenu user={session.user} />
        ) : (
          <SignInButton disabled={session.status === 'loading'} />
        )}
      </div>
    </header>
  )
}
