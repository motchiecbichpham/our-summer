import { type ReactNode } from 'react'

type StageProps = {
  hud?: ReactNode
  tools?: ReactNode
  legend?: ReactNode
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
