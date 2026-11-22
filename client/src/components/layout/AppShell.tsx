import { type ReactNode } from 'react'
import { Topbar } from './Topbar'

type AppShellProps = {
  sidebar: ReactNode
  rail: ReactNode
  children: ReactNode
}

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
