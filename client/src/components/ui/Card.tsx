import { type ComponentProps, type ReactNode } from 'react'

type CardProps = Omit<ComponentProps<'section'>, 'title'> & {
  title?: string
  children: ReactNode
  className?: string
}

export function Card({ title, children, className = '', ...rest }: CardProps) {
  return (
    <section className={`card ${className}`.trim()} {...rest}>
      {title && <h3 className="eyebrow card__title">{title}</h3>}
      {children}
    </section>
  )
}
