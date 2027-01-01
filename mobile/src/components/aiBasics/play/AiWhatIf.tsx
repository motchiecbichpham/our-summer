import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { postAiWhatIf } from '../../../api/aiBasics'
import { useI18n } from '../../../i18n/useI18n'
import { type AiActivity, type AiWhatIfView, type WhatIfResult } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { WhatIfResultCard } from '../../lab/learning/WhatIfResultCard'
import { ScenePage } from '../../layout'
import { Button } from '../../ui'
import { AiBoard } from '../boards/AiBoard'

const HERO_HEIGHT = 90

type AiWhatIfProps = { slug: string; activity: AiActivity; whatIf: AiWhatIfView; guess: string; onExit: () => void }

const ignore = () => {}

/**
 * A What if (FR-7): the changed run, played by the same rules but shown only, then the guess against what happened.
 * It is recorded on its own and never touches the attempt.
 */
export function AiWhatIf({ slug, activity, whatIf, guess, onExit }: AiWhatIfProps) {
  const { t, lang } = useI18n()
  const [outcome, setOutcome] = useState<{ result: WhatIfResult | null; failed: boolean }>({ result: null, failed: false })

  useEffect(() => {
    let live = true
    postAiWhatIf(slug, whatIf.id, guess, lang)
      .then((result) => live && setOutcome({ result, failed: false }))
      .catch(() => live && setOutcome({ result: null, failed: true }))
    return () => {
      live = false
    }
  }, [slug, whatIf.id, guess, lang])

  return (
    <ScenePage scene="ai" heroHeight={HERO_HEIGHT} close={{ label: t('mobile.back'), onPress: onExit }}>
      <View style={styles.bar}>
        <Text accessibilityLiveRegion="polite" style={styles.strong}>
          {t('learn.whatIfBanner', { label: whatIf.label })}
        </Text>
        <Button label={t('learn.stop')} variant="secondary" onPress={onExit} />
      </View>
      {whatIf.state ? <AiBoard activity={activity} state={whatIf.state} onChange={ignore} readOnly /> : null}
      <WhatIfResultCard whatIf={whatIf} guessOptionId={guess} result={outcome.result} failed={outcome.failed} onBack={onExit} />
    </ScenePage>
  )
}

const styles = StyleSheet.create({
  bar: { gap: tokens.space[2] },
  strong: text.heading,
})
