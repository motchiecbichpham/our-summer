import { useId, useState } from 'react'
import { useI18n } from '../../../i18n'
import { StoryText } from '../../caseStudies/detail/StorySection'
import { Button, Callout } from '../../ui'

export function AnswerReveal({ phenomenon, startOpen }: { phenomenon: string; startOpen: boolean }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(startOpen)
  const answerId = useId()

  return (
    <section className="case-section">
      <Callout tone="insight" title={t('experiment.why')}>
        {!open && <p>{t('experiment.guess')}</p>}
        <div id={answerId} className="experiment__answer" hidden={!open}>
          {open && <StoryText text={phenomenon} />}
        </div>
        <Button
          variant="ghost"
          className="experiment__reveal"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen(!open)}
        >
          {t(open ? 'experiment.hideAnswer' : 'experiment.showAnswer')}
        </Button>
      </Callout>
    </section>
  )
}
