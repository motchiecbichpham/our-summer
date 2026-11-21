import { type ReactNode } from 'react'

export type CalloutTone = 'tip' | 'insight' | 'warn' | 'plain'

type CalloutProps = {
  tone?: CalloutTone
  title: string
  icon?: ReactNode
  children: ReactNode
}

const defaultIcons: Record<CalloutTone, string> = {
  tip: '✦',
  insight: '◆',
  warn: '!',
  plain: '→',
}

export function Callout({ tone = 'plain', title, icon, children }: CalloutProps) {
  return (
    <aside className={`callout callout--${tone}`}>
      <span className="callout__icon" aria-hidden="true">
        {icon ?? defaultIcons[tone]}
      </span>
      <div>
        <p className="callout__title">{title}</p>
        <div className="callout__body">{children}</div>
      </div>
    </aside>
  )
}
