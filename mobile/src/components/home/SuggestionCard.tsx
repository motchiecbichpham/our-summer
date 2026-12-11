import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { useI18n } from '../../i18n/useI18n'
import { STAR_VALUES, type HomeSuggestion, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { type CoachTarget } from '../tour/coachSteps'
import { Button, Card, Pill, type PillTone } from '../ui'

const ACTION_KEYS: Record<HomeSuggestion['status'], MessageKey> = {
  not_started: 'start.start',
  in_progress: 'start.continue',
  finished: 'start.again',
}

const DIFFICULTY: Record<HomeSuggestion['difficulty'], { key: MessageKey; tone: PillTone }> = {
  1: { key: 'difficulty.1', tone: 'green' },
  2: { key: 'difficulty.2', tone: 'amber' },
  3: { key: 'difficulty.3', tone: 'red' },
}

const COVER_HEIGHT = 160

export type SuggestionCardProps = {
  suggestion: HomeSuggestion
  onStart: () => void
  /** The coach-mark target to ring, if it is on this card. */
  highlight: CoachTarget | null
}

/** Home's one suggestion (docs/specs/home-onboarding.md, product-tour.md "Stars on Home"). */
export function SuggestionCard({ suggestion, onStart, highlight }: SuggestionCardProps) {
  const { t } = useI18n()
  const [coverFailed, setCoverFailed] = useState(false)
  const difficulty = DIFFICULTY[suggestion.difficulty]
  const stars = suggestion.kind === 'experiment' ? STAR_VALUES.firstExperiment : STAR_VALUES.firstCase

  return (
    <Card eyebrow={t(suggestion.kind === 'experiment' ? 'nav.lab' : 'nav.cases')} highlighted={highlight === 'suggestion'}>
      {suggestion.coverImageUrl && !coverFailed ? (
        // Decorative: the title names the item. expo-image, as covers are often SVG (React Native's Image can't draw them).
        <Image
          accessible={false}
          source={{ uri: assetUrl(suggestion.coverImageUrl) }}
          style={styles.cover}
          contentFit="cover"
          onError={() => setCoverFailed(true)}
        />
      ) : null}
      <Text role="heading" style={styles.title}>
        {suggestion.title}
      </Text>
      <View style={styles.meta}>
        <Pill label={t(difficulty.key)} tone={difficulty.tone} />
        <Pill label={t('cases.minutes', { n: suggestion.estimatedMinutes })} />
        {suggestion.needsAdult ? <Pill label={t('start.needsAdult')} tone="amber" /> : null}
      </View>
      {suggestion.status !== 'finished' ? (
        <View style={[styles.stars, highlight === 'stars' ? styles.ring : null]}>
          <Text style={styles.text}>{t('start.stars', { stars, clean: STAR_VALUES.clean })}</Text>
        </View>
      ) : null}
      {!suggestion.matchesAgeGroup ? <Text style={styles.note}>{t('start.mismatch')}</Text> : null}
      <Button label={t(ACTION_KEYS[suggestion.status])} onPress={onStart} />
    </Card>
  )
}

const styles = StyleSheet.create({
  cover: { height: COVER_HEIGHT, borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  stars: { padding: tokens.space[1], borderRadius: tokens.radius.sm, borderWidth: 2, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.ink },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  note: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
})
