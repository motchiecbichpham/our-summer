import { type ReactNode } from 'react'
import { Pin } from './Pin'
import { Scene, type SceneName } from './Scene'

/** The banner at the top of a subject's list: its scene, a white title, one line and Pin. */
export function SceneBanner({ scene, title, lead }: { scene: SceneName; title: ReactNode; lead: string }) {
  return (
    <Scene name={scene} className="scene-banner">
      <div className="scene-banner__text">
        {title}
        <p className="scene-banner__lead">{lead}</p>
      </div>
      <Pin className="scene-banner__pin" />
    </Scene>
  )
}
