import { useRef, type MouseEvent } from 'react'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'
import { MainNav } from './MainNav'

type NavDrawerProps = {
  activeId: string
}

/** Menu button + slide-in drawer with the main nav. Shown below 1200px only. */
export function NavDrawer({ activeId }: NavDrawerProps) {
  const { t } = useI18n()
  const dialogRef = useRef<HTMLDialogElement>(null)

  const close = () => dialogRef.current?.close()

  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close()
  }

  return (
    <>
      <button
        type="button"
        className="control menu-btn"
        aria-label={t('nav.openMenu')}
        onClick={() => dialogRef.current?.showModal()}
      >
        <Icon name="menu" size={18} />
      </button>
      <dialog ref={dialogRef} className="dialog drawer" aria-label={t('nav.menu')} onClick={onDialogClick}>
        <div className="drawer__head">
          <span className="eyebrow">{t('nav.menu')}</span>
          <button type="button" className="control drawer__close" aria-label={t('nav.closeMenu')} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <MainNav activeId={activeId} className="nav--drawer" />
      </dialog>
    </>
  )
}
