import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

/** A titled part of a page. `action` sits at the title's right (a link to the whole list). */
export function Section({ title, action, children, testID }: { title: string; action?: ReactNode; children: ReactNode; testID?: string }) {
  return (
    <View style={styles.section} testID={testID}>
      <View style={styles.top}>
        <Text role="heading" style={styles.title}>
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: tokens.space[3] },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.space[2] },
  title: { ...text.heading, flexShrink: 1 },
})
