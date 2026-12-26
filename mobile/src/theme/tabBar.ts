import { type ViewStyle } from 'react-native'

import { tokens } from './tokens'

/**
 * The bottom tab bar's style. The bar pads itself by the bottom safe-area inset, but the active tab's fill is
 * painted on the item inside that padding, so on iPhones with a home indicator the fill stopped short of the
 * screen edge. Removing the padding lets the items (and their fill) run to the edge; the bar's height already
 * includes the inset, and the labels sit at the top of each item, clear of the home indicator.
 */
export const tabBarStyle: ViewStyle = {
  backgroundColor: tokens.color.sheet,
  borderTopColor: tokens.color.line,
  paddingBottom: 0,
}

/** For a screen that uses the whole phone (the lab). */
export const hiddenTabBarStyle: ViewStyle = { display: 'none' }
