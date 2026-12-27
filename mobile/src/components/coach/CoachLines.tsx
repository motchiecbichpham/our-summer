import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { feedbackIcons } from '../aiBasics/aiDisplay'
import { type ChatLine } from './useLabCoach'

/** A plain hint has no mark: the popup it shows in already opens from a light bulb. */
const MARK = { guide: '', warn: '⚠ ', cheer: '✓ ' } as const

/** What Pin said, on one line: the move's notice, then Pin's own words. */
export const lineText = ({ notice, text, tone }: ChatLine): string =>
  [notice ? `${feedbackIcons[notice.tone]} ${notice.text}` : null, text ? `${MARK[tone]}${text}` : null].filter(Boolean).join(' ')

/** Pin's last few lines, the newest at the end (the lab's suggestion popup). */
export function CoachLines({ lines }: { lines: ChatLine[] }) {
  const { t } = useI18n()
  if (lines.length === 0) return <Text style={styles.empty}>{t('mobile.coach.empty')}</Text>
  return (
    <View testID="coach-chat" accessibilityLiveRegion="polite" style={styles.lines}>
      {lines.map((line) => (
        <Text key={line.id} style={styles.text}>
          {lineText(line)}
        </Text>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  lines: { gap: tokens.space[2] },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  empty: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
