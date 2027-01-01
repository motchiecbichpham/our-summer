import { useId, useState } from 'react'
import { type MessageKey, useI18n } from '../../../i18n'
import { StoryText } from '../../caseStudies/detail/StorySection'
import { Button, Callout } from '../../ui'

type AnswerRevealProps = {
  phenomenon: string
  startOpen: boolean
  /** The box's title and the line shown while the answer is hidden; an experiment's by default. */
  titleKey?: MessageKey
  guessKey?: MessageKey
}

export function AnswerReveal({ phenomenon, startOpen, titleKey = 'experiment.why', guessKey = 'experiment.guess' }: AnswerRevealProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(startOpen)
  const answerId = useId()

  return (
    <section className="case-section">
      <Callout tone="insight" title={t(titleKey)}>
        {!open && <p>{t(guessKey)}</p>}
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
