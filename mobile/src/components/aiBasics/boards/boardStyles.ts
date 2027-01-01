import { StyleSheet } from 'react-native'

import { text } from '../../../theme/text'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

/** The look the AI boards share: tiles, and right and wrong marks (always with ✓ or ✕, NFR-3). */
export const board = StyleSheet.create({
  area: { gap: 18 },
  section: { gap: tokens.space[3] },
  hint: text.body,
  empty: text.body,
  text: { ...text.body, color: tokens.color.ink },
  strong: { ...text.strong, color: tokens.color.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  /** A tile whose content stacks (a bin, a placed card). */
  stack: { flexDirection: 'column', alignItems: 'stretch' },
  spread: { justifyContent: 'space-between' },
  /** Fills its Grid cell. */
  grow: { flexGrow: 1 },
  tile: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.input,
    borderWidth: 2,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.surface,
  },
  picked: { borderColor: tokens.color.sun, backgroundColor: tokens.color['sun-soft'] },
  disabled: { opacity: DISABLED_OPACITY },
  right: { borderColor: tokens.color['green-soft'], backgroundColor: tokens.color['green-soft'] },
  wrong: { borderColor: tokens.color.coral, backgroundColor: tokens.color['coral-soft'] },
  wrongText: { ...text.small, color: tokens.color['coral-ink'] },
  emoji: { fontSize: tokens.font.display, lineHeight: tokens.font.display * 1.25, textAlign: 'center' },
  label: { ...text.label, flexShrink: 1 },
})
