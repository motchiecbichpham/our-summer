import { useEffect, useRef } from 'react'
import { type PracticeSession } from '../../api/types'
import { useI18n } from '../../i18n'

type OutputImage = PracticeSession['caseStudy']['outputImage']

export function OutputPhoto({ image, large = false }: { image: OutputImage; large?: boolean }) {
  const { t } = useI18n()
  return (
    <div className={`output__frame ${large ? 'output__frame--large' : ''}`.trim()}>
      {image ? (
        <img className="output__img" src={image.url} alt={image.alt} />
      ) : (
        <div className="output__placeholder" role="img" aria-label={t('output.placeholder')}>
          <span className="output__camera" aria-hidden="true" />
          <span>{t('output.placeholder')}</span>
        </div>
      )}
    </div>
  )
}

type OutputPanelProps = { image: OutputImage; onOpen: () => void }

export function OutputPanel({ image, onOpen }: OutputPanelProps) {
  const { t } = useI18n()
  return (
    <aside className="output" aria-labelledby="output-title">
      <h2 id="output-title" className="eyebrow output__title">{t('output.title')}</h2>
      <button type="button" className="output__open" onClick={onOpen} aria-label={t('output.open')}>
        <OutputPhoto image={image} />
      </button>
      <p className="output__match">{t('output.match')}</p>
    </aside>
  )
}

export function PhotoDialog({ image, open, onClose }: { image: OutputImage; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} className="sim-dialog photo-dialog" onClose={onClose} aria-labelledby="photo-dialog-title">
      <h2 id="photo-dialog-title" className="eyebrow">{t('output.title')}</h2>
      <OutputPhoto image={image} large />
      <button type="button" className="btn btn--ghost" onClick={onClose}>
        {t('output.close')}
      </button>
    </dialog>
  )
}
