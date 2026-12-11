import { StyleSheet } from 'react-native'

import { fontFamily } from '../../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

/** The look the AI boards share: sections, tiles, right and wrong marks (always with ✓ or ✕, NFR-3). */
export const board = StyleSheet.create({
  area: { gap: tokens.space[4] },
  section: { gap: tokens.space[2] },
  title: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink },
  hint: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
  empty: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.muted },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
  strong: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  /** A tile whose content stacks (a bin, a placed card). */
  stack: { flexDirection: 'column', alignItems: 'stretch' },
  spread: { justifyContent: 'space-between' },
  tile: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  picked: { borderColor: tokens.color.ink, borderWidth: 2, backgroundColor: tokens.color.green },
  disabled: { opacity: DISABLED_OPACITY },
  right: { backgroundColor: tokens.color.green },
  wrong: { backgroundColor: tokens.color['red-tile'], borderColor: tokens.color['red-tile-line'] },
  wrongText: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['red-ink'] },
  emoji: { fontSize: tokens.font.lg },
  label: { flexShrink: 1, fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  meter: { flexDirection: 'row', height: tokens.space[1], borderRadius: tokens.radius.sm, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  meterFill: { backgroundColor: tokens.color.success },
})
