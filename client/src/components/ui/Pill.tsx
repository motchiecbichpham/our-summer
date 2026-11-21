import { type ReactNode } from 'react'

export type PillTone = 'sand' | 'green' | 'mint' | 'violet' | 'blue' | 'amber' | 'red' | 'ink'

type PillProps = {
  tone?: PillTone
  /** label = small uppercase chapter label; tag = regular tag */
  kind?: 'tag' | 'label'
  icon?: ReactNode
  children: ReactNode
}

export function Pill({ tone = 'sand', kind = 'tag', icon, children }: PillProps) {
  const kindClass = kind === 'label' ? 'pill--label' : ''
  return (
    <span className={`pill pill--${tone} ${kindClass}`.trim()}>
      {icon}
      {children}
    </span>
  )
}
