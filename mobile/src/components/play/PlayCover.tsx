import { type ComponentRef, type ReactNode, type Ref } from 'react'
import { StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { type SceneName } from '../brand/sceneArt'
import { ScenePage } from '../layout'

const PIN_WIDTH = 150
const HERO_HEIGHT = 240

export type CoverClose = { label: string; onPress: () => void }

type PlayCoverProps = {
  scene?: SceneName
  heroHeight?: number
  /** Over the scene; Pin by default. */
  hero?: ReactNode
  /** Leaves the activity, from the scene's corner. */
  close: CoverClose
  /** Where a screen reader goes when the cover appears. */
  boxRef?: Ref<ComponentRef<typeof View>>
  children: ReactNode
}

/** A step of an activity that takes the whole screen over its board: the intro, the guess, what happened, the end. */
export function PlayCover({ scene = 'guess', heroHeight = HERO_HEIGHT, hero, close, boxRef, children }: PlayCoverProps) {
  return (
    <View ref={boxRef} collapsable={false} testID="play-cover" style={styles.fill}>
      <ScenePage
        scene={scene}
        heroHeight={heroHeight}
        body="panel"
        close={close}
        hero={
          hero ?? (
            <View style={styles.pin}>
              <PinPicture width={PIN_WIDTH} />
            </View>
          )
        }
      >
        {children}
      </ScenePage>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, zIndex: 2, backgroundColor: tokens.color.surface },
  // Pin stands beside the close button's row, not under it.
  pin: { flexGrow: 1, alignItems: 'center', justifyContent: 'flex-end', marginTop: -tokens.space[7] },
})
