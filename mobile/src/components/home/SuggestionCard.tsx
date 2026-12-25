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

/** The cover's side, at the banner's right. */
const COVER_SIZE = 88

export type SuggestionCardProps = {
  suggestion: HomeSuggestion
  onStart: () => void
  /** The coach-mark target to ring, if it is on this card. */
  highlight: CoachTarget | null
}

/**
 * Home's one suggestion as the "Today's mission" banner on a violet tile (docs/specs/mobile-splash-login-home.md;
 * home-onboarding.md, product-tour.md "Stars on Home"): the title with the cover on the right, the pills, the stars
 * line and the button. The coach marks ring the banner and its stars line.
 */
export function SuggestionCard({ suggestion, onStart, highlight }: SuggestionCardProps) {
  const { t } = useI18n()
  const [coverFailed, setCoverFailed] = useState(false)
  const difficulty = DIFFICULTY[suggestion.difficulty]
  const stars = suggestion.kind === 'experiment' ? STAR_VALUES.firstExperiment : STAR_VALUES.firstCase

  return (
    <Card highlighted={highlight === 'suggestion'} style={styles.banner} testID="mission-banner">
      <View style={styles.top}>
        <View style={styles.heading}>
          {/* Card's eyebrow is muted, under AA on violet: the banner's is ink-2. */}
          <Text style={styles.eyebrow}>{t('mobile.home.mission')}</Text>
          <Text role="heading" style={styles.title}>
            {suggestion.title}
          </Text>
        </View>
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
      </View>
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
      <Button label={t(ACTION_KEYS[suggestion.status])} onPress={onStart} style={styles.action} />
    </Card>
  )
}

const styles = StyleSheet.create({
  banner: { backgroundColor: tokens.color.violet },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.space[3] },
  cover: { width: COVER_SIZE, height: COVER_SIZE, borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'] },
  heading: { flex: 1, gap: tokens.space[1] },
  eyebrow: { fontFamily: fontFamily.bold, fontSize: tokens.font.xs, letterSpacing: 1, textTransform: 'uppercase', color: tokens.color['ink-2'] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  stars: { padding: tokens.space[1], borderRadius: tokens.radius.sm, borderWidth: 2, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.ink },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  note: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color['ink-2'] },
  action: { alignSelf: 'flex-start' },
})
