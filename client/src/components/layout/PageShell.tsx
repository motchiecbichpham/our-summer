import { type ReactNode } from 'react'
import { MainNav } from './MainNav'
import { Topbar } from './Topbar'

type PageShellProps = {
  activeNavId: string
  children: ReactNode
  sideNav?: boolean
}

export function PageShell({ activeNavId, children, sideNav = true }: PageShellProps) {
  return (
    <div className="shell">
      <Topbar activeNavId={activeNavId} />
      <div className={`frame ${sideNav ? '' : 'frame--full'}`.trim()}>
        {sideNav && (
          <aside className="side-nav">
            <MainNav activeId={activeNavId} className="nav--side" />
          </aside>
        )}
        {children}
      </div>
    </div>
  )
}
