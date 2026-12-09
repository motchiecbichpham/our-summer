import { useI18n } from '../../../i18n'
import { type MirrorEntry } from './labPracticeRules'

export type { MirrorEntry }

type BenchMirrorProps = {
  entries: MirrorEntry[]
  /** With WebGL off the mirror is the bench: shown, and used with the action menu. */
  visible: boolean
  picking: boolean
  onOpen: (key: string, button: HTMLElement) => void
  onFocusKey: (key: string | null, button: HTMLElement | null) => void
}

/** One focusable button per table spot and per item on the bench, named with its place and contents. */
export function BenchMirror({ entries, visible, picking, onOpen, onFocusKey }: BenchMirrorProps) {
  const { t } = useI18n()
  return (
    <div className={visible ? 'bench-mirror' : 'bench-mirror visually-hidden-focusable'}>
      <p className={visible ? 'eyebrow' : 'visually-hidden'}>{t('labMirror.table')}</p>
      <ul className="bench-mirror__list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <button
              type="button"
              data-lab-key={entry.key}
              className={`bench-mirror__item ${entry.wrong ? 'is-wrong' : ''} ${picking ? 'is-picking' : ''}`.trim()}
              onClick={(e) => onOpen(entry.key, e.currentTarget)}
              onFocus={(e) => onFocusKey(entry.key, e.currentTarget)}
              onBlur={() => onFocusKey(null, null)}
            >
              {entry.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
