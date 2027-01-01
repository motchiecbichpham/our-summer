import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

/** A detail page's heading, centred on its sheet: a tag, the title, a line or two. */
export function PageHeading({ tag, title, lead }: { tag?: ReactNode; title: string; lead?: string }) {
  return (
    <View style={styles.box}>
      {tag ? <View>{tag}</View> : null}
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      {lead ? <Text style={styles.lead}>{lead}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: tokens.space[2] },
  title: { ...text.title, textAlign: 'center' },
  lead: { ...text.body, textAlign: 'center' },
})
