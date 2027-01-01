import { useEffect, type ReactNode } from 'react'
import { type SceneName } from '../brand'
import { LevelCard } from '../stars/LevelCard'
import { useStars } from '../stars/starsContext'
import { Brand } from './Brand'
import { MainNav } from './MainNav'
import { Topbar } from './Topbar'

type PageShellProps = {
  activeNavId: string
  /** The left of the header: the page's title, or a count on a list. */
  title?: ReactNode
  /** A back link on the left of the header, before the title. */
  back?: { to: string; label: string }
  /** More controls at the start of the header's right side. */
  headerExtra?: ReactNode
  /** 'nav': the side bar and the header; 'full': the header with the logo; 'bare': the page brings its own bar. */
  frame?: 'nav' | 'full' | 'bare'
  /** A scene behind the whole page (the Welcome page). */
  scene?: SceneName
  children: ReactNode
}

export function PageShell({ activeNavId, title, back, headerExtra, frame = 'nav', scene, children }: PageShellProps) {
  const { reload } = useStars()
  // Each page asks for the stars again, so they are right after a finished mission.
  useEffect(() => {
    if (frame === 'nav') reload()
  }, [frame, reload])

  return (
    <div className={`shell shell--${frame} ${scene ? `scene scene--${scene}` : ''}`.trim()}>
      {frame === 'nav' && (
        <div className="side-nav">
          <Brand />
          <MainNav activeId={activeNavId} className="nav--side" />
          <LevelCard />
        </div>
      )}
      <div className="shell__main">
        {frame !== 'bare' && (
          <Topbar activeNavId={activeNavId} title={title} back={back} extra={headerExtra} withBrand={frame === 'full'} />
        )}
        {children}
      </div>
    </div>
  )
}
