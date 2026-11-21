import { useEffect, useRef, type MouseEvent } from 'react'
import { Icon } from '../ui'

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)
const shortcutLabel = isMac ? '⌘K' : 'Ctrl K'

/** Search button + dialog. Opens with a click or ⌘K / Ctrl K. Results come later. */
export function SearchDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const open = () => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (isMac ? e.metaKey : e.ctrlKey)) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // A click on the dialog element itself (not its content) is a click on the backdrop
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) e.currentTarget.close()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="control search"
        aria-label="Search the course"
        aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        onClick={open}
      >
        <Icon name="search" />
        <span className="search__hint">Search lessons & devices…</span>
        <kbd className="kbd">{shortcutLabel}</kbd>
      </button>

      <dialog
        ref={dialogRef}
        className="dialog search-dialog"
        aria-label="Search"
        onClick={onDialogClick}
        onClose={() => buttonRef.current?.focus()}
      >
        <div className="search-dialog__field">
          <Icon name="search" />
          <input type="search" placeholder="Search lessons & devices…" autoFocus />
          <kbd className="kbd">Esc</kbd>
        </div>
        <p className="muted-copy search-dialog__empty">No results yet.</p>
      </dialog>
    </>
  )
}
