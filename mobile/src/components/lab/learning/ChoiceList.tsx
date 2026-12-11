import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LearningOption } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

type ChoiceListProps = {
  legend: string
  options: LearningOption[]
  value: string | null
  onChange?: (id: string) => void
  /** Read-only once answered. */
  disabled?: boolean
  /** The student's own pick, marked "Your guess" when `showGuessTag`. */
  guessId?: string | null
  showGuessTag?: boolean
  /** The right option, marked once it may be shown. */
  correctId?: string | null
}

/** A tap-to-choose question: a radio group, with the guess and the right answer marked once answered. */
export function ChoiceList({ legend, options, value, onChange, disabled = false, guessId = null, showGuessTag = false, correctId = null }: ChoiceListProps) {
  const { t } = useI18n()
  return (
    <View role="radiogroup" accessibilityLabel={legend} style={styles.group}>
      <Text style={styles.legend}>{legend}</Text>
      {options.map((o) => {
        const right = correctId === o.id
        const tag = right ? `✓ ${t('learn.rightAnswer')}` : showGuessTag && guessId === o.id ? t('learn.yourGuess') : null
        return (
          <Pressable
            key={o.id}
            role="radio"
            accessibilityLabel={tag ? `${o.text}, ${tag}` : o.text}
            accessibilityState={{ checked: value === o.id, disabled }}
            disabled={disabled}
            onPress={() => onChange?.(o.id)}
            style={[styles.option, value === o.id ? styles.picked : null, right ? styles.right : null, disabled && !right && value !== o.id ? styles.dim : null]}
          >
            <Text style={styles.mark} aria-hidden>
              {value === o.id ? '◉' : '○'}
            </Text>
            <Text style={styles.text}>{o.text}</Text>
            {showGuessTag && guessId === o.id ? <Text style={styles.tag}>{t('learn.yourGuess')}</Text> : null}
            {right ? <Text style={styles.tag}>✓ {t('learn.rightAnswer')}</Text> : null}
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: tokens.space[2] },
  legend: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  option: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  picked: { borderColor: tokens.color.ink, borderWidth: 2 },
  right: { backgroundColor: tokens.color.green },
  dim: { opacity: DISABLED_OPACITY + 0.4 },
  mark: { fontSize: tokens.font.md, color: tokens.color.ink },
  text: { flex: 1, fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  tag: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color['success-ink'] },
})
