import { useState, type ReactNode } from 'react'
import { Pill, type PillTone } from '../ui'

type DetailHeaderProps = {
  name: string
  cover: { url: string; alt: string }
  pill: { tone: PillTone; label: string }
  meta: string
  children?: ReactNode
}

export function DetailHeader({ name, cover, pill, meta, children }: DetailHeaderProps) {
  return (
    <header className="case-detail__head">
      <DetailCover key={cover.url} name={name} cover={cover} pill={pill} />
      <p className="case-detail__meta">{meta}</p>
      <h1 className="title case-detail__title">{name}</h1>
      {children}
    </header>
  )
}

function DetailCover({ name, cover, pill }: Pick<DetailHeaderProps, 'name' | 'cover' | 'pill'>) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="case-detail__cover">
      {failed ? (
        <div className="case-card__fallback" aria-hidden="true">
          {name.charAt(0)}
        </div>
      ) : (
        <img src={cover.url} alt={cover.alt} onError={() => setFailed(true)} />
      )}
      <span className="case-card__domain">
        <Pill kind="label" tone={pill.tone}>
          {pill.label}
        </Pill>
      </span>
    </div>
  )
}
