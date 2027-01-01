import { type ReactNode } from 'react'

export type SceneName = 'welcome' | 'home' | 'sign-in' | 'toy-box' | 'me' | 'life' | 'lab' | 'ai'

/** A drawn background (tools/make-scenes.mjs) with content on it. The pictures are set in scenes.css. */
export function Scene({ name, className = '', children }: { name: SceneName; className?: string; children?: ReactNode }) {
  return <div className={`scene scene--${name} ${className}`.trim()}>{children}</div>
}
