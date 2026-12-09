import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { FeedbackLine } from '../aiBasics/play/FeedbackLine'
import { Button } from '../ui'
import { type ChatLine, type LabCoach } from './useLabCoach'

const MARK = { guide: '💡', warn: '⚠', cheer: '✓' } as const

type CoachChatProps = { coach: LabCoach; onHelp: () => void }

/** Pin, the coach, as a 2D chat under the bench: Pin's last few lines (read out as they come) and "Help me". */
export function CoachChat({ coach, onHelp }: CoachChatProps) {
  const { t } = useI18n()
  if (coach.mode === 'off') return null
  return (
    <View accessibilityLabel={t('coach.label')} style={styles.box} testID="coach-chat">
      <Text role="heading" style={styles.who}>
        {t('coach.name')}
      </Text>
      <View accessibilityLiveRegion="polite" style={styles.lines}>
        {coach.lines.length === 0 ? <Text style={styles.empty}>{t('mobile.coach.empty')}</Text> : coach.lines.map((line) => <Line key={line.id} line={line} />)}
      </View>
      <Button label={t('coach.help')} variant="ghost" onPress={onHelp} />
    </View>
  )
}

function Line({ line }: { line: ChatLine }) {
  return (
    <View style={styles.line}>
      {line.notice ? <FeedbackLine feedback={line.notice} hint="" /> : null}
      {line.text ? (
        <Text style={styles.text}>
          <Text aria-hidden>{MARK[line.tone]} </Text>
          {line.text}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2], padding: tokens.space[3], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color.line, backgroundColor: tokens.color.raised },
  who: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.muted },
  lines: { gap: tokens.space[2] },
  line: { gap: tokens.space[1] },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  empty: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
