import { Brand } from './Brand'
import { LanguageMenu } from './LanguageMenu'
import { NavDrawer } from './NavDrawer'
import { SearchDialog } from './SearchDialog'
import { SignInButton } from './SignInButton'
import { ThemeToggle } from './ThemeToggle'

type TopbarProps = {
  activeNavId?: string
}

export function Topbar({ activeNavId = 'cases' }: TopbarProps) {
  return (
    <header className="topbar">
      <NavDrawer activeId={activeNavId} />
      <Brand />
      <SearchDialog />
      <LanguageMenu />
      <ThemeToggle />
      <SignInButton />
    </header>
  )
}
