import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { useI18n } from '../../i18n/useI18n'
import { STAR_VALUES, type HomeSuggestion, type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { difficultyView } from '../data/factDisplay'
import { type CoachTarget } from '../tour/coachSteps'
import { Button, Card, Pill, StarAmount } from '../ui'

const ACTION_KEYS: Record<HomeSuggestion['status'], MessageKey> = {
  not_started: 'start.start',
  in_progress: 'start.continue',
  finished: 'start.again',
}

const COVER_HEIGHT = 152

export type SuggestionCardProps = {
  suggestion: HomeSuggestion
  onStart: () => void
  /** The coach-mark target to ring, if it is on this card. */
  highlight: CoachTarget | null
}

/**
 * Home's one suggestion as the "Today's mission" card (docs/specs/home-onboarding.md; product-tour.md "Stars on
 * Home"): its own cover, the title, the pills, the stars line and the button. The coach marks ring the card and its
 * stars line.
 */
export function SuggestionCard({ suggestion, onStart, highlight }: SuggestionCardProps) {
  const { t } = useI18n()
  const [coverFailed, setCoverFailed] = useState(false)
  const stars = suggestion.kind === 'experiment' ? STAR_VALUES.firstExperiment : STAR_VALUES.firstCase

  return (
    <Card highlighted={highlight === 'suggestion'} style={styles.card} testID="mission-banner">
      {suggestion.coverImageUrl && !coverFailed ? (
        // Decorative: the title names the item. expo-image, as covers are often SVG (React Native's Image can't draw them).
        <Image accessible={false} source={{ uri: assetUrl(suggestion.coverImageUrl) }} style={styles.cover} contentFit="cover" onError={() => setCoverFailed(true)} />
      ) : null}
      <View style={styles.words}>
        <View>
          <Text style={styles.tag}>{t('mobile.home.mission')}</Text>
          <Text role="heading" style={text.title}>
            {suggestion.title}
          </Text>
        </View>
        <View style={styles.pills}>
          <Pill {...difficultyView(suggestion.difficulty, t)} />
          <Pill label={t('cases.minutes', { n: suggestion.estimatedMinutes })} tone="sky" icon="timer" />
          {suggestion.needsAdult ? <Pill label={t('start.needsAdult')} tone="sun" icon="adult" /> : null}
        </View>
        {suggestion.status !== 'finished' ? (
          <View style={[styles.stars, highlight === 'stars' ? styles.ring : null]}>
            <StarAmount label="" />
            <Text style={styles.line}>{t('mobile.home.earn', { stars: t('stars.total', { n: stars }) })}</Text>
          </View>
        ) : null}
        {!suggestion.matchesAgeGroup ? <Text style={text.small}>{t('start.mismatch')}</Text> : null}
        <Button label={t(ACTION_KEYS[suggestion.status])} onPress={onStart} />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  card: { padding: 0, gap: 0 },
  cover: { height: COVER_HEIGHT, borderTopLeftRadius: tokens.radius.card - 3, borderTopRightRadius: tokens.radius.card - 3, backgroundColor: tokens.color['coral-soft'] },
  words: { gap: tokens.space[3], padding: tokens.space[4] },
  tag: { ...text.smallStrong, color: tokens.color['coral-ink'] },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  stars: { flexDirection: 'row', alignItems: 'center', margin: -5, padding: 2, borderRadius: tokens.radius.tile, borderWidth: 3, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.purple },
  line: { ...text.body, flex: 1, color: tokens.color.ink },
})
