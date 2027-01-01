// The sheet under the bench (docs/specs/mobile-lab-portrait.md): what Pin says, then the shelf, or one item's actions in
// its place. A bench item dropped on it goes back to the shelf.
import { type ReactNode } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'

import { tokens } from '../../../theme/tokens'
import { type ViewRef } from './measure'
import { type Sheet } from './useItemSheet'

/** An item's actions scroll inside this share of the screen, so the bench stays in view. */
const SHEET_SHARE = 0.36

type LabPanelProps = {
  sheet: Sheet | null
  sheetContent: ReactNode
  /** Pin's words: always there, so a warning shows while an item's actions are open. */
  pin: ReactNode
  /** The shelf and the help button. */
  children: ReactNode
  bottomInset: number
  boxRef: ViewRef
}

const sheetKey = ({ ref, mode }: Sheet) => `${ref.item}#${ref.instance ?? ''}:${mode.kind}`

export function LabPanel({ sheet, sheetContent, pin, children, bottomInset, boxRef }: LabPanelProps) {
  const { height } = useWindowDimensions()
  return (
    <View ref={boxRef} collapsable={false} testID="lab-panel" style={[styles.panel, { paddingBottom: bottomInset + tokens.space[3] }]}>
      {pin}
      {sheet ? (
        // Each step (the actions, a place, the amount) starts at its top.
        <ScrollView key={sheetKey(sheet)} style={{ maxHeight: height * SHEET_SHARE }} contentContainerStyle={styles.sheet}>
          {sheetContent}
        </ScrollView>
      ) : (
        children
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { gap: tokens.space[3], marginTop: -tokens.radius.panel, paddingTop: tokens.space[5], borderTopLeftRadius: tokens.radius.panel, borderTopRightRadius: tokens.radius.panel, backgroundColor: tokens.color.bg },
  sheet: { paddingHorizontal: tokens.space[5], paddingBottom: tokens.space[2] },
})
