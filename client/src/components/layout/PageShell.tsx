import { type ReactNode } from 'react'
import { MainNav } from './MainNav'
import { Topbar } from './Topbar'

type PageShellProps = {
  activeNavId: string
  /** the page's <main> element */
  children: ReactNode
  /** false hides the side nav (e.g. the sign-in page) */
  sideNav?: boolean
}

/** Top bar, the side nav (desktop) and the page body. Below 1200px the nav moves into the ☰ drawer. */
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
