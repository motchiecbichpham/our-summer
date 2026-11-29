import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getStars } from '../../api/stars'
import { type PublicUser } from '../../api/types'
import { useAuth } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'

export function ProfileMenu({ user }: { user: PublicUser }) {
  const { t, lang } = useI18n()
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)
  // "Level 3 · 430 ★": loaded when the menu opens, not on every page (docs/specs/achievements.md).
  const [stars, setStars] = useState<{ level: number; total: number } | null>(null)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    getStars(lang, controller.signal)
      .then((summary) => setStars({ level: summary.level, total: summary.total }))
      // The menu works without the line; it just isn't shown.
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.error('Could not load the stars summary', err)
      })
    return () => controller.abort()
  }, [open, lang])
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onSignOut = () => {
    setOpen(false)
    signOut().catch((err: unknown) => console.error(err))
  }

  const initial = [...user.nickname.trim()][0] ?? '?'

  return (
    <div className="profile-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`control profile-menu__btn ${open ? 'is-open' : ''}`.trim()}
        aria-haspopup="menu"
        aria-expanded={open}
        data-tour="achievements"
        data-tour-variant="menu"
        aria-label={`${t('profile.menu')}: ${user.nickname}`}
        onClick={() => setOpen(!open)}
      >
        <span className="profile-menu__avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="profile-menu__name">{user.nickname}</span>
        <span className="lang__chev profile-menu__chev">
          <Icon name="chevronDown" size={14} stroke={2.2} />
        </span>
      </button>
      {open && (
        <div className="profile-menu__panel">
          <div className="profile-menu__who">
            <p className="profile-menu__nickname">{t('profile.signedInAs', { nickname: user.nickname })}</p>
            <p className="profile-menu__email">{user.email}</p>
            {stars && (
              <Link className="profile-menu__stars" to="/achievements" onClick={() => setOpen(false)}>
                {t('stars.menuLine', { level: stars.level, n: stars.total })}
              </Link>
            )}
          </div>
          <ul role="menu" aria-label={t('profile.menu')}>
            <li role="none">
              <Link role="menuitem" className="profile-menu__item" to="/profile" onClick={() => setOpen(false)} autoFocus>
                {t('profile.myProfile')}
              </Link>
            </li>
            <li role="none">
              <Link role="menuitem" className="profile-menu__item" to="/?tour=1" onClick={() => setOpen(false)}>
                {t('tour.take')}
              </Link>
            </li>
            <li role="none">
              <button type="button" role="menuitem" className="profile-menu__item" onClick={onSignOut}>
                {t('profile.signOut')}
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
