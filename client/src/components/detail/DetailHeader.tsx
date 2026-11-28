import { useState, type ReactNode } from 'react'
import { Pill, type PillTone } from '../ui'

type DetailHeaderProps = {
  name: string
  cover: { url: string; alt: string }
  pill: { tone: PillTone; label: string }
  meta: ReactNode
  /** When the cover fails, show its alt text instead of the name's first letter. */
  altOnError?: boolean
  children?: ReactNode
}

export function DetailHeader({ name, cover, pill, meta, altOnError = false, children }: DetailHeaderProps) {
  return (
    <header className="case-detail__head">
      <DetailCover key={cover.url} name={name} cover={cover} pill={pill} altOnError={altOnError} />
      <p className="case-detail__meta">{meta}</p>
      <h1 className="title case-detail__title">{name}</h1>
      {children}
    </header>
  )
}

function DetailCover({ name, cover, pill, altOnError }: Pick<DetailHeaderProps, 'name' | 'cover' | 'pill' | 'altOnError'>) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="case-detail__cover">
      <DetailCoverMedia name={name} cover={cover} failed={failed} altOnError={altOnError} onError={() => setFailed(true)} />
      <span className="case-card__domain">
        <Pill kind="label" tone={pill.tone}>
          {pill.label}
        </Pill>
      </span>
    </div>
  )
}

type DetailCoverMediaProps = Pick<DetailHeaderProps, 'name' | 'cover' | 'altOnError'> & {
  failed: boolean
  onError: () => void
}

/** The cover image, or its fallback once it failed to load. */
export function DetailCoverMedia({ name, cover, failed, altOnError, onError }: DetailCoverMediaProps) {
  if (!failed) return <img src={cover.url} alt={cover.alt} onError={onError} />
  if (altOnError) return <div className="case-card__fallback case-card__fallback--alt">{cover.alt}</div>
  return (
    <div className="case-card__fallback" aria-hidden="true">
      {name.charAt(0)}
    </div>
  )
}
