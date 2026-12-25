import { Image, StyleSheet } from 'react-native'

// The 2D Pin (docs/specs/mobile-splash-login-home.md, "Art"): drawn in assets/art/pin.svg, rendered to PNGs by
// tools/render-art.sh. Interface art shipped with the app, not content.
const PIN = require('../../../assets/images/pin.png')

/** The drawing's width over its height (the SVG's viewBox, 370 x 475). */
export const PIN_ASPECT_RATIO = 370 / 475

/** Pin's width so it is at most `maxWidth` wide and `maxHeight` tall (a short screen shrinks the hero). */
export const pinWidthToFit = (maxWidth: number, maxHeight: number): number => Math.max(0, Math.min(maxWidth, maxHeight * PIN_ASPECT_RATIO))

/** Pin, `width` points wide. Decorative: the text beside it says what the screen is. */
export function PinPicture({ width }: { width: number }) {
  return (
    <Image
      source={PIN}
      accessible={false}
      aria-hidden
      testID="pin-picture"
      resizeMode="contain"
      style={[styles.image, { width, height: width / PIN_ASPECT_RATIO }]}
    />
  )
}

const styles = StyleSheet.create({ image: { flexShrink: 0 } })
