import { useEffect, useState } from 'react'
import { postAiWhatIf } from '../../api/aiBasics'
import { type AiActivity, type AiWhatIfView, type WhatIfResult } from '../../api/types'
import { useI18n } from '../../i18n'
import { WhatIfResultCard } from '../lab/learning/WhatIfResultCard'
import { AiBoard } from './boards/AiBoard'

type AiWhatIfProps = {
  slug: string
  activity: AiActivity
  whatIf: AiWhatIfView
  guess: string
  onExit: () => void
}

/**
 * A What if (docs/specs/ai-basics.md, FR-7): the changed run, played by the same rules but shown only, then the guess
 * against what happened. It is recorded on its own and never touches the attempt.
 */
export function AiWhatIf({ slug, activity, whatIf, guess, onExit }: AiWhatIfProps) {
  const { t, lang } = useI18n()
  const [outcome, setOutcome] = useState<{ result: WhatIfResult | null; failed: boolean }>({ result: null, failed: false })

  useEffect(() => {
    let live = true
    postAiWhatIf(slug, whatIf.id, guess, lang)
      .then((result) => {
        if (live) setOutcome({ result, failed: false })
      })
      .catch((err: unknown) => {
        console.error(err)
        if (live) setOutcome({ result: null, failed: true })
      })
    return () => {
      live = false
    }
  }, [slug, whatIf.id, guess, lang])

  return (
    <div className="mission ai-play ai-what-if">
      <div className="mission-bar ai-bar">
        <p className="ai-bar__what-if" role="status">
          <strong>{t('learn.whatIfBanner', { label: whatIf.label })}</strong>
        </p>
        <button type="button" className="btn btn--ghost" onClick={onExit}>
          {t('learn.stop')}
        </button>
      </div>
      <div className="ai-play__body ai-what-if__body">
        {whatIf.state && (
          <div className="ai-play__work">
            <AiBoard activity={activity} state={whatIf.state} onChange={() => {}} readOnly />
          </div>
        )}
        <WhatIfResultCard whatIf={whatIf} guessOptionId={guess} result={outcome.result} failed={outcome.failed} onBack={onExit} />
      </div>
    </div>
  )
}
