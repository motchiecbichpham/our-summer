import { useEffect, useRef, useState } from 'react'
import { type StarLevel, type StarSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { useIsAdmin } from '../admin/AdminContentControls'
import { badgeBar, badgeState, toGo } from './starDisplay'
import { ToyBadge } from './ToyBadge'
import { ToyImage } from './ToyImage'

/** All 8 toys in level order. Pressing one opens a small popover; Esc closes it and focus returns to the badge. */
export function ToyShelf({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  // Admins see all the toys in colour, to check the art; their own stars and bars are unchanged.
  const revealed = useIsAdmin()
  const buttons = useRef(new Map<number, HTMLButtonElement>())
  const currentMin = summary.levels.find((l) => l.level === summary.level)?.minStars ?? 0

  const close = (level: number) => {
    setOpen(null)
    buttons.current.get(level)?.focus()
  }

  return (
    <section className="toy-shelf" aria-labelledby="toy-shelf-title">
      <h2 id="toy-shelf-title" className="eyebrow toy-shelf__title">{t('achievements.shelf')}</h2>
      <ul className="toy-shelf__grid">
        {summary.levels.map((level) => {
          const state = badgeState(level.level, summary.level)
          return (
            <li key={level.level} className="toy-shelf__slot">
              <ToyBadge
                ref={(el) => {
                  if (el) buttons.current.set(level.level, el)
                  else buttons.current.delete(level.level)
                }}
                level={level}
                state={state}
                bar={badgeBar(level, summary.total, summary.levels)}
                barMin={state === 'next' ? currentMin : 0}
                toGo={toGo(level, summary.total)}
                expanded={open === level.level}
                revealed={revealed}
                onOpen={() => setOpen(open === level.level ? null : level.level)}
              />
              {open === level.level && (
                <ToyPopover level={level} locked={state !== 'earned' && !revealed} onClose={() => close(level.level)} />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function ToyPopover({ level, locked, onClose }: { level: StarLevel; locked: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      }
    }
    const onPointer = (e: PointerEvent) => {
      const slot = ref.current?.parentElement
      if (slot && !slot.contains(e.target as Node)) closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  const titleId = `toy-popover-${level.level}`
  return (
    <div ref={ref} className="toy-popover" role="dialog" aria-labelledby={titleId}>
      <ToyImage className="toy-popover__image" src={level.imageUrl} locked={locked} />
      <p id={titleId} className="toy-popover__name">{t('stars.levelName', { n: level.level, name: level.name })}</p>
      <p className="toy-popover__tagline">{level.tagline}</p>
      <p className="toy-popover__needed">{t('achievements.needed', { n: level.minStars })}</p>
      <button type="button" className="btn btn--ghost btn--small toy-popover__close" onClick={onClose}>
        {t('achievements.close')}
      </button>
    </div>
  )
}
