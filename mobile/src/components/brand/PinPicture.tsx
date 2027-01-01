import { Image, StyleSheet } from 'react-native'

// The 2D Pin (the Figma art): drawn in assets/art/pin.svg, rendered to PNGs by
// tools/render-art.sh. Interface art shipped with the app, not content.
const PIN = require('../../../assets/images/pin.png')

/** The drawing's width over its height (the SVG's viewBox, 222 x 285). */
export const PIN_ASPECT_RATIO = 222 / 285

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
