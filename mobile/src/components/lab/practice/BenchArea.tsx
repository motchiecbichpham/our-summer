// The bench's part of the screen (docs/specs/mobile-lab-portrait.md): the 3D scene, or the 2D list when it can't
// run (both side by side with a screen reader), with "Empty and rinse" over the scene.
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { labRules, menuLabel, mirrorEntriesOf } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { Button } from '../../ui'
import { BenchMirror } from './BenchMirror'
import { SceneView } from './SceneView'
import { type useLabPractice } from './useLabPractice'

type BenchAreaProps = {
  lab: ReturnType<typeof useLabPractice>
  /** Short lines at the bottom left: a toast, offline, "Stuck?". */
  notes: string[]
}

export function BenchArea({ lab, notes }: BenchAreaProps) {
  const { t } = useI18n()
  const { scene, play, sheet, rinse, dragStart, dragEnabled, screenReader } = lab
  const { model, bench } = play
  const { origin } = scene
  const sceneShown = scene.status !== 'failed' && origin !== null
  const listShown = !sceneShown || screenReader
  const openEntry = (key: string) => (labRules.isSpot(key) ? sheet.tapSpot(key) : sheet.tapItem(labRules.parseRef(key)))
  return (
    <View style={styles.area}>
      <View style={styles.bench}>
        {sceneShown ? (
          <View style={styles.bench}>
            <SceneView scene={{ ...scene, origin }} drag={{ enabled: dragEnabled, ...dragStart.bench }} boxRef={dragStart.sceneBox} />
          </View>
        ) : null}
        {listShown ? (
          <ScrollView style={styles.bench} contentContainerStyle={styles.list}>
            <BenchMirror entries={mirrorEntriesOf(model, bench, play.tx, t)} onOpen={openEntry} fallback={!sceneShown} reaction={sceneShown ? null : play.reactionText} />
          </ScrollView>
        ) : null}
      </View>
      {rinse.container ? (
        // Its own touch is not "a tap elsewhere" (LabPractice clears the button on any other touch).
        <View pointerEvents="box-none" style={styles.top} onTouchStart={(event) => event.stopPropagation()}>
          <Button label={menuLabel(t, model, rinse.container, 'empty')} compact onPress={rinse.rinse} />
        </View>
      ) : null}
      {/* Over the scene; under the 2D list, which it would hide. */}
      <View pointerEvents="box-none" style={[styles.bottom, listShown ? null : styles.over]}>
        <View pointerEvents="box-none" style={styles.messages}>
          {(sceneShown && play.caption ? [play.caption, ...notes] : notes).map((note) => (
            <Text key={note} role="status" accessibilityLiveRegion="polite" style={styles.note}>
              {note}
            </Text>
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  // A framed window standing in the purple scene.
  area: { flex: 1, marginHorizontal: tokens.space[4], overflow: 'hidden', borderRadius: tokens.radius.card, borderWidth: 4, borderColor: tokens.color.surface, backgroundColor: tokens.color.bg },
  bench: { flex: 1, flexDirection: 'row' },
  list: { padding: tokens.space[2] },
  top: { position: 'absolute', top: tokens.space[2], left: 0, right: 0, alignItems: 'center' },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: tokens.space[2], padding: tokens.space[2] },
  over: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  messages: { flex: 1, gap: tokens.space[1] },
  note: {
    alignSelf: 'flex-start',
    paddingHorizontal: tokens.space[2],
    paddingVertical: tokens.space[1],
    borderRadius: tokens.radius.tile,
    backgroundColor: tokens.color.surface,
    ...text.smallStrong,
    color: tokens.color.body,
    overflow: 'hidden',
  },
})
