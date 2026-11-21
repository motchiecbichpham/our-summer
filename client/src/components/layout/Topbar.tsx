import { useSession } from '../../auth/useSession'
import { Brand } from './Brand'
import { LanguageMenu } from './LanguageMenu'
import { NavDrawer } from './NavDrawer'
import { ProfileMenu } from './ProfileMenu'
import { SignInButton } from './SignInButton'
import { ThemeToggle } from './ThemeToggle'

type TopbarProps = {
  activeNavId?: string
}

export function Topbar({ activeNavId = 'cases' }: TopbarProps) {
  const session = useSession()
  return (
    <header className="topbar">
      <NavDrawer activeId={activeNavId} />
      <Brand />
      <LanguageMenu />
      <ThemeToggle />
      {session.status === 'signed-in' ? (
        <ProfileMenu user={session.user} />
      ) : (
        <SignInButton disabled={session.status === 'loading'} />
      )}
    </header>
  )
}
