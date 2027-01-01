import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type AgeGroup } from '../../shared'
import { text } from '../../theme/text'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { useFocusedLoad } from '../data/useLoad'
import { COVER_CARD_HEIGHT, CoverCard, Grid, Section } from '../layout'
import { Icon, Spinner } from '../ui'
import { HOME_SECTIONS, pickOffer, type HomeSection } from './homeSections'

type ExploreSectionProps = {
  highlighted: boolean
  /** Today's mission, already on Home: not offered a second time. */
  mission?: string
  /** The student's age range: the AI lessons offered are at that level. */
  ageGroup: AgeGroup | null
}

/** Home's "What do you want to explore?": from each section one item at random, in its own list's card. */
export function ExploreSection({ highlighted, mission, ageGroup }: ExploreSectionProps) {
  const { t } = useI18n()
  return (
    <View testID="explore" style={[styles.box, highlighted ? styles.ring : null]}>
      <Section title={t('mobile.home.explore')}>
        <Grid columns={2}>
          {HOME_SECTIONS.map((section) => (
            <SectionPick key={section.path} section={section} mission={mission} ageGroup={ageGroup} />
          ))}
        </Grid>
      </Section>
    </View>
  )
}

/** A section's name, which opens its whole list, over the item picked from it. */
function SectionPick({ section, mission, ageGroup }: { section: HomeSection; mission?: string; ageGroup: AgeGroup | null }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  // Drawn once, so the card stays while Home is open and when it refreshes; the next launch draws again.
  const [seed] = useState(Math.random)
  const { load } = useFocusedLoad(`explore:${section.path}:${lang}:${ageGroup}`, (signal) => section.offers(lang, signal, ageGroup))
  const openList = () => router.navigate(section.path as Href)
  const offer = load.kind === 'ready' ? pickOffer(load.data, seed, mission) : undefined
  return (
    <View testID={`explore-${section.path}`} style={styles.pick}>
      <Pressable role="link" accessibilityLabel={t(section.nameKey)} onPress={openList} style={styles.name}>
        <Text style={styles.nameText}>{t(section.nameKey)}</Text>
        <Icon name="next" size={18} color={tokens.color['purple-ink']} />
      </Pressable>
      {load.kind === 'loading' ? <Spinner label={t(section.nameKey)} /> : (offer?.card ?? <SectionCard section={section} onPress={openList} />)}
    </View>
  )
}

/** The section itself, when it has nothing to offer. */
function SectionCard({ section, onPress }: { section: HomeSection; onPress: () => void }) {
  const { t } = useI18n()
  const { subtitleKey, tint, cover } = section.fallback
  const subtitle = t(subtitleKey)
  return (
    <CoverCard
      label={`${t(section.nameKey)}, ${subtitle}`}
      onPress={onPress}
      coverHeight={COVER_CARD_HEIGHT}
      cover={
        <View style={[styles.art, { backgroundColor: tokens.color[tint] }]}>
          <Image source={cover} accessible={false} aria-hidden resizeMode="contain" style={styles.picture} />
        </View>
      }
    >
      <Text style={text.body}>{subtitle}</Text>
    </CoverCard>
  )
}

const styles = StyleSheet.create({
  // The ring is always there, so the coach mark doesn't move the cards.
  box: { margin: -tokens.space[2], padding: 5, borderRadius: tokens.radius.card, borderWidth: 3, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.purple },
  pick: { flexGrow: 1 },
  name: { minHeight: MIN_TOUCH_TARGET, flexDirection: 'row', alignItems: 'center', gap: 2 },
  nameText: { ...text.strong, flexShrink: 1, color: tokens.color['purple-ink'] },
  art: { flex: 1, alignItems: 'center' },
  picture: { height: '100%', aspectRatio: 1 },
})
