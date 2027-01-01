import { StyleSheet, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { tokens } from '../../theme/tokens'
import { Cover } from '../ui/Cover'

const WIDTH = 300
const FRAME = 6

/** A detail page's picture (an API cover, which has its own background), framed like a card standing in the scene. */
export function CoverHero({ url, alt }: { url: string; alt: string }) {
  return (
    <View style={styles.box}>
      <View style={styles.frame}>
        <Cover url={url} alt={alt} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: tokens.space[3] },
  frame: { width: WIDTH, maxWidth: '86%', padding: FRAME, borderRadius: tokens.radius.card, backgroundColor: tokens.color.surface, ...shadows.card },
})
