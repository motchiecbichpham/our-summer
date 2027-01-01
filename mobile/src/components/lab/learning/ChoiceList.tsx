import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type LearningOption } from '../../../shared'
import { solidEdge } from '../../../theme/shadows'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { Icon } from '../../ui'

const RADIO_SIZE = 26
const CHECK_SIZE = 16
const EDGE = 4
/** An answer that was neither picked nor right, once answered: quieter, still readable. */
const DIMMED_OPACITY = 0.85

type ChoiceListProps = {
  legend: string
  /** What the question is about, when it stands apart from it (AI Basics practice). */
  about?: string
  /** `means`: a small line on when this answer is right. */
  options: (LearningOption & { means?: string })[]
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
export function ChoiceList({ legend, about, options, value, onChange, disabled = false, guessId = null, showGuessTag = false, correctId = null }: ChoiceListProps) {
  const { t } = useI18n()
  return (
    <View role="radiogroup" accessibilityLabel={about ? `${legend} ${about}` : legend} style={styles.group}>
      <Text style={styles.legend}>{legend}</Text>
      {about ? <Text style={styles.about}>{about}</Text> : null}
      {options.map((o) => {
        const right = correctId === o.id
        const tag = right ? `✓ ${t('learn.rightAnswer')}` : showGuessTag && guessId === o.id ? t('learn.yourGuess') : null
        return (
          <Pressable
            key={o.id}
            role="radio"
            accessibilityLabel={tag ? `${o.text}, ${tag}` : o.text}
            accessibilityHint={o.means}
            accessibilityState={{ checked: value === o.id, disabled }}
            disabled={disabled}
            onPress={() => onChange?.(o.id)}
            style={[styles.option, solidEdge(right ? tokens.color.green : value === o.id ? tokens.color.purple : tokens.color.line, EDGE), value === o.id ? styles.picked : null, right ? styles.right : null, disabled && !right && value !== o.id ? styles.dim : null]}
          >
            <View style={styles.words}>
              <Text style={styles.text}>{o.text}</Text>
              {o.means ? <Text style={styles.means}>{o.means}</Text> : null}
              {showGuessTag && guessId === o.id ? <Text style={styles.tag}>{t('learn.yourGuess')}</Text> : null}
              {right ? <Text style={[styles.tag, styles.rightTag]}>✓ {t('learn.rightAnswer')}</Text> : null}
            </View>
            <View testID={`radio-${o.id}`} style={[styles.radio, value === o.id ? styles.radioOn : null, right ? styles.radioRight : null]}>
              {value === o.id || right ? <Icon name="check" size={CHECK_SIZE} color={tokens.color.surface} /> : null}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: 14 },
  legend: text.heading,
  about: { ...text.strong, color: tokens.color.ink, padding: tokens.space[4], borderRadius: tokens.radius.button, backgroundColor: tokens.color['sky-soft'] },
  means: { ...text.label, color: tokens.color.body },
  option: {
    minHeight: 59,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    marginBottom: EDGE,
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.button,
    borderWidth: 2.5,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.surface,
  },
  picked: { borderColor: tokens.color.purple, backgroundColor: tokens.color['purple-soft'] },
  right: { borderColor: tokens.color.green, backgroundColor: tokens.color['green-soft'] },
  dim: { opacity: DIMMED_OPACITY },
  words: { flex: 1, gap: 2 },
  text: { ...text.strong, color: tokens.color.ink },
  tag: { ...text.smallStrong, color: tokens.color['purple-ink'] },
  rightTag: { color: tokens.color['green-ink'] },
  radio: { width: RADIO_SIZE, height: RADIO_SIZE, borderRadius: RADIO_SIZE / 2, borderWidth: 2, borderColor: tokens.color.muted, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.surface },
  radioOn: { borderColor: tokens.color.purple, backgroundColor: tokens.color.purple },
  radioRight: { borderColor: tokens.color['green-ink'], backgroundColor: tokens.color['green-ink'] },
})
