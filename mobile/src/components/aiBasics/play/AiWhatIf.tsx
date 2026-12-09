import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { postAiWhatIf } from '../../../api/aiBasics'
import { useI18n } from '../../../i18n/useI18n'
import { type AiActivity, type AiWhatIfView, type WhatIfResult } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { Button, Card } from '../../ui'
import { AiBoard } from '../boards/AiBoard'

type AiWhatIfProps = { slug: string; activity: AiActivity; whatIf: AiWhatIfView; guess: string; onExit: () => void }

const ignore = () => {}

/**
 * A What if (FR-7): the changed run, played by the same rules but shown only, then the guess against what happened.
 * It is recorded on its own and never touches the attempt.
 */
export function AiWhatIf({ slug, activity, whatIf, guess, onExit }: AiWhatIfProps) {
  const { t, lang } = useI18n()
  const [outcome, setOutcome] = useState<{ result: WhatIfResult | null; failed: boolean }>({ result: null, failed: false })
  const text = (id: string | undefined) => whatIf.options.find((o) => o.id === id)?.text ?? ''

  useEffect(() => {
    let live = true
    postAiWhatIf(slug, whatIf.id, guess, lang)
      .then((result) => live && setOutcome({ result, failed: false }))
      .catch(() => live && setOutcome({ result: null, failed: true }))
    return () => {
      live = false
    }
  }, [slug, whatIf.id, guess, lang])

  const { result, failed } = outcome
  return (
    <View style={styles.main}>
      <View style={styles.bar}>
        <Text accessibilityLiveRegion="polite" style={styles.strong}>
          {t('learn.whatIfBanner', { label: whatIf.label })}
        </Text>
        <Button label={t('learn.stop')} variant="ghost" onPress={onExit} />
      </View>
      {whatIf.state ? <AiBoard activity={activity} state={whatIf.state} onChange={ignore} readOnly /> : null}
      <Card>
        <Text role="heading" style={styles.title}>
          {whatIf.label}
        </Text>
        <View accessibilityLiveRegion="polite" style={styles.main}>
          <Text style={styles.strong}>
            {t('learn.youGuessed', { option: text(guess) })} {result ? (result.correct ? '✓' : '✗') : ''}
          </Text>
          {result ? <Text style={styles.strong}>{t('learn.happened', { option: text(result.correctOptionId) })}</Text> : null}
          {result ? <Text style={styles.text}>{result.why}</Text> : null}
          {failed ? (
            <Text role="alert" style={styles.error}>
              {t('learn.whatIfSaveError')}
            </Text>
          ) : null}
        </View>
        <Button label={t('learn.backToResults')} onPress={onExit} />
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[3] },
  bar: { gap: tokens.space[2] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  error: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color.danger },
})
