import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { inRowsOfTwo, LEARN_CATEGORIES, tintColor, type LearnCategory } from './categories'

/** Lines a card name may take before it ends with "…" (spec E-3). */
const NAME_LINES = 2

/** Home's "Categories": the Learn sections as a 2-column grid of cover cards (docs/specs/mobile-splash-login-home.md). */
export function CategoryGrid({ highlighted }: { highlighted: boolean }) {
  const { t } = useI18n()
  return (
    <View testID="category-grid" style={[styles.box, highlighted ? styles.ring : null]}>
      <Text role="heading" style={styles.heading}>
        {t('mobile.home.categories')}
      </Text>
      {inRowsOfTwo(LEARN_CATEGORIES).map((row) => (
        <View key={row[0].nameKey} style={styles.row}>
          {row.map((category) => (
            <CategoryCard key={category.nameKey} category={category} />
          ))}
          {/* An odd last card keeps one column's width. */}
          {row.length === 1 ? <View style={styles.spacer} /> : null}
        </View>
      ))}
    </View>
  )
}

function CategoryCard({ category }: { category: LearnCategory }) {
  const { t } = useI18n()
  const router = useRouter()
  const [coverFailed, setCoverFailed] = useState(false)
  const name = t(category.nameKey)
  const subtitle = t(category.subtitleKey)
  return (
    <Pressable
      role="link"
      accessibilityLabel={`${name}, ${subtitle}`}
      onPress={() => router.push(category.path as Href)}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={[styles.tile, { backgroundColor: tintColor(category.tint) }]}>
        {/* Decorative; if it can't be shown the tinted tile stays, without a picture (spec E-4). */}
        {coverFailed ? null : (
          <Image
            testID={`category-cover-${category.tint}`}
            source={category.cover}
            accessible={false}
            aria-hidden
            resizeMode="contain"
            style={styles.cover}
            onError={() => setCoverFailed(true)}
          />
        )}
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={NAME_LINES}>
          {name}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[3], padding: tokens.space[1], borderRadius: tokens.radius.lg, borderWidth: 2, borderColor: 'transparent' },
  ring: { borderColor: tokens.color.ink },
  heading: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  row: { flexDirection: 'row', gap: tokens.space[3] },
  spacer: { flex: 1 },
  card: { flex: 1, overflow: 'hidden', borderRadius: tokens.radius.lg, borderWidth: 1, borderColor: tokens.color.line, backgroundColor: tokens.color.card },
  pressed: { backgroundColor: tokens.color['bg-2'] },
  tile: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  cover: { width: '100%', height: '100%' },
  text: { padding: tokens.space[3], gap: tokens.space[1] },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.md, color: tokens.color.ink },
  subtitle: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
})
