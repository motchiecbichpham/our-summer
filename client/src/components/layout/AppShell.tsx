import { type ReactNode } from 'react'
import { Topbar } from './Topbar'

type AppShellProps = {
  sidebar: ReactNode
  rail: ReactNode
  children: ReactNode
}

/** Top bar + three columns: sidebar | sheet (children) | rail. */
export function AppShell({ sidebar, rail, children }: AppShellProps) {
  return (
    <div className="shell">
      <Topbar />
      <div className="body">
        <aside className="sidebar">{sidebar}</aside>
        <main className="sheet">{children}</main>
        <aside className="rail">{rail}</aside>
      </div>
    </div>
  )
}
