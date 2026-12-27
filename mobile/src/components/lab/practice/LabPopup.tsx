// The lab's centred popup (docs/specs/mobile-lab-landscape.md, 4): over the dimmed bench, at most 420 pt wide and 80%
// of the screen high, scrolling inside. `LabPopup` (Steps, Safety, Pin) closes with ✕, a tap outside or Android back;
// `LabCardPopup` (the intro, the guess, the end...) closes only with its own buttons and leaves the header in reach.
import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { fontFamily } from '../../../theme/fonts'
import { BACKDROP, tokens } from '../../../theme/tokens'
import { IconButton } from '../../ui'
import { readReducedMotion } from './sceneSetup'
import { focusScreenReader } from './screenReaderFocus'

const MAX_WIDTH = 420
const MAX_HEIGHT_RATIO = 0.8

function useBoxSize() {
  const { height } = useWindowDimensions()
  return { maxWidth: MAX_WIDTH, maxHeight: height * MAX_HEIGHT_RATIO }
}

type LabPopupProps = { title: string; onClose: () => void; children: ReactNode }

/** Mounted while open. */
export function LabPopup({ title, onClose, children }: LabPopupProps) {
  const { t } = useI18n()
  const size = useBoxSize()
  const heading = useRef<ComponentRef<typeof View>>(null)
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    let live = true
    void readReducedMotion().then((reduced) => live && setAnimated(!reduced))
    return () => {
      live = false
    }
  }, [])
  return (
    <Modal
      visible
      transparent
      animationType={animated ? 'fade' : 'none'}
      // iOS shows a modal in portrait only unless told otherwise.
      supportedOrientations={['portrait', 'landscape', 'landscape-left', 'landscape-right']}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onShow={() => focusScreenReader(heading)}
    >
      <View style={[styles.fill, styles.centre]}>
        <Pressable testID="lab-popup-outside" accessible={false} importantForAccessibility="no" aria-hidden onPress={onClose} style={styles.backdrop} />
        <View testID="lab-popup" accessibilityViewIsModal style={[styles.box, size]}>
          <View style={styles.head}>
            <View ref={heading} accessible role="heading" accessibilityLabel={title} style={styles.heading}>
              <Text style={styles.title}>{title}</Text>
            </View>
            <IconButton icon="remove" accessibilityLabel={t('labPractice.close')} onPress={onClose} />
          </View>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

/** Covers the bench and the panel, not the header; `children` is a Card. */
export function LabCardPopup({ children, boxRef }: { children: ReactNode; boxRef: Ref<ComponentRef<typeof View>> }) {
  const size = useBoxSize()
  return (
    <View style={[styles.fill, styles.centre, styles.dim]}>
      <View ref={boxRef} collapsable={false} testID="lab-card" style={[styles.box, size]}>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  centre: { alignItems: 'center', justifyContent: 'center', padding: tokens.space[2] },
  dim: { backgroundColor: BACKDROP },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: BACKDROP },
  // `flexShrink`: a card also stays inside what the header leaves.
  box: { width: '100%', flexShrink: 1, borderRadius: tokens.radius.lg, backgroundColor: tokens.color.sheet, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: tokens.space[4], paddingRight: tokens.space[1] },
  heading: { flex: 1 },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: tokens.space[3], paddingHorizontal: tokens.space[4], paddingBottom: tokens.space[4] },
})
