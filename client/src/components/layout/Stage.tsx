import { type ReactNode } from 'react'

type StageProps = {
  /** live readings (StatChip) shown top-left */
  hud?: ReactNode
  /** toolbar buttons shown top-right */
  tools?: ReactNode
  /** small legend shown bottom-left */
  legend?: ReactNode
  /** the simulation itself; later the 3D scene */
  children: ReactNode
}

export function Stage({ hud, tools, legend, children }: StageProps) {
  return (
    <section className="stage" aria-label="Simulation">
      {hud && <div className="stage__hud">{hud}</div>}
      {tools && <div className="stage__tools">{tools}</div>}
      <div className="stage__canvas">{children}</div>
      {legend && <div className="stage__legend">{legend}</div>}
    </section>
  )
}
