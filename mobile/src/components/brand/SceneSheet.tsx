import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { tokens } from '../../theme/tokens'

/** The raised sheet under a scene hero: it overlaps the scene's bottom edge by its corner radius and runs to the bottom. */
export function SceneSheet({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return <View style={[styles.sheet, { paddingBottom: insets.bottom + tokens.space[6] }]}>{children}</View>
}

const styles = StyleSheet.create({
  sheet: {
    flexGrow: 1,
    marginTop: -tokens.radius.lg,
    gap: tokens.space[3],
    padding: tokens.space[5],
    borderTopLeftRadius: tokens.radius.lg,
    borderTopRightRadius: tokens.radius.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.sheet,
  },
})
