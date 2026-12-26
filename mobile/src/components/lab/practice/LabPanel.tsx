// The side panel (docs/specs/mobile-lab-landscape.md, 4): the shelf, which collapses to a strip, or one item's actions
// in its place. The outer view stays the same in both states: a bench item dropped on it goes back to the shelf.
import { type ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'
import { IconButton } from '../../ui'
import { type ViewRef } from './measure'
import { type Sheet } from './useItemSheet'

/** One column of the shelf's 72 pt tiles, with a small space on each side. */
const SHELF_WIDTH = 88
/** An item's actions are buttons with text: they need more room. */
const SHEET_WIDTH = 168

type LabPanelProps = {
  open: boolean
  onToggle: (open: boolean) => void
  /** An item's actions: they open the panel while they show. */
  sheet: Sheet | null
  sheetContent: ReactNode
  /** The shelf. */
  children: ReactNode
  boxRef: ViewRef
}

const sheetKey = ({ ref, mode }: Sheet) => `${ref.item}#${ref.instance ?? ''}:${mode.kind}`

export function LabPanel({ open, onToggle, sheet, sheetContent, children, boxRef }: LabPanelProps) {
  const { t } = useI18n()
  const width = sheet ? styles.sheetWidth : open ? styles.shelfWidth : styles.strip
  return (
    <View ref={boxRef} collapsable={false} testID="lab-panel" style={[styles.panel, width]}>
      {sheet ? (
        // Each step (the actions, a place, the amount) starts at its top.
        <ScrollView key={sheetKey(sheet)} contentContainerStyle={styles.sheet}>
          {sheetContent}
        </ScrollView>
      ) : open ? (
        <>
          <View style={styles.head}>
            <IconButton icon="collapse" accessibilityLabel={t('mobile.lab.hideItems')} onPress={() => onToggle(false)} />
          </View>
          {children}
        </>
      ) : (
        <IconButton icon="expand" accessibilityLabel={t('mobile.lab.showItems')} onPress={() => onToggle(true)} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { backgroundColor: tokens.color.sheet },
  shelfWidth: { width: SHELF_WIDTH },
  sheetWidth: { width: SHEET_WIDTH },
  strip: { width: MIN_TOUCH_TARGET },
  head: { alignItems: 'center' },
  sheet: { padding: tokens.space[2] },
})
