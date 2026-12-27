import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../navigation/paths'
import { type StarSummary, type WeeklyStars } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'
import { ToyImage } from './ToyImage'
import { bannerOf, type Banner } from './weekDisplay'

const TOY_SIZE = 72
const TITLE_KEYS = { studied: 'progress.keepItUp', ready: 'progress.ready', 'all-awake': 'stars.awake' } as const satisfies Record<Banner['kind'], string>

type ProgressBannerProps = { stars: StarSummary; thisWeek: WeeklyStars; lastWeek: WeeklyStars }

/** An encouraging line and the next toy; a new student also gets a way to start. */
export function ProgressBanner({ stars, thisWeek, lastWeek }: ProgressBannerProps) {
  const { t } = useI18n()
  const router = useRouter()
  const banner = bannerOf(stars, thisWeek, lastWeek)
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.words}>
          <Text role="heading" style={styles.title}>
            {t(TITLE_KEYS[banner.kind])}
          </Text>
          {banner.kind === 'all-awake' ? null : <Text style={styles.text}>{t('progress.toWake', { n: banner.toGo, name: banner.toy.name })}</Text>}
        </View>
        {banner.toy ? <ToyImage url={banner.toy.imageUrl} size={TOY_SIZE} locked={banner.kind !== 'all-awake'} /> : null}
      </View>
      {banner.kind === 'ready' && banner.isNew ? (
        <Button label={t('achievements.openLab')} variant="ghost" onPress={() => router.navigate(CHEMISTRY_LAB_PATH as Href)} style={styles.cta} />
      ) : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: tokens.color.green, borderColor: tokens.color.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  words: { flex: 1, gap: tokens.space[1] },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  cta: { borderColor: tokens.color.ink },
})
