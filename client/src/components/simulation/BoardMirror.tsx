import { useI18n } from '../../i18n'

export type MirrorPart = {
  key: string
  label: string
  wrong: boolean
  anchors: { key: string; label: string; wrong: boolean }[]
}

type BoardMirrorProps = {
  parts: MirrorPart[]
  /** Visible as a list when there is no 3D board; otherwise only for keyboards and screen readers */
  visible: boolean
  onOpen: (key: string, button: HTMLElement) => void
  onFocusKey: (key: string | null, button: HTMLElement | null) => void
}

/** One focusable button per part and per anchor, with its name and state: the board without a mouse. */
export function BoardMirror({ parts, visible, onOpen, onFocusKey }: BoardMirrorProps) {
  const { t } = useI18n()
  return (
    <section className={visible ? 'board-mirror' : 'board-mirror visually-hidden-focusable'} aria-label={t('mirror.label')}>
      <ul className="board-mirror__list">
        {parts.map((part) => (
          <li key={part.key}>
            <button
              type="button"
              className={`board-mirror__item ${part.wrong ? 'is-wrong' : ''}`.trim()}
              onClick={(e) => onOpen(part.key, e.currentTarget)}
              onFocus={(e) => onFocusKey(part.key, e.currentTarget)}
              onBlur={() => onFocusKey(null, null)}
              aria-describedby="device-tooltip"
            >
              {part.wrong && <span aria-hidden="true">✕ </span>}
              {part.label}
            </button>
            {part.anchors.length > 0 && (
              <ul className="board-mirror__anchors">
                {part.anchors.map((anchor) => (
                  <li key={anchor.key}>
                    <button
                      type="button"
                      className={`board-mirror__item board-mirror__anchor ${anchor.wrong ? 'is-wrong' : ''}`.trim()}
                      onClick={(e) => onOpen(anchor.key, e.currentTarget)}
                      onFocus={(e) => onFocusKey(anchor.key, e.currentTarget)}
                      onBlur={() => onFocusKey(null, null)}
                    >
                      {anchor.wrong && <span aria-hidden="true">✕ </span>}
                      {anchor.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
