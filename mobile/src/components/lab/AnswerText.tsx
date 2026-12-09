import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

/** The phenomenon, a paragraph per blank line (the web's `StoryText`). */
export function AnswerText({ text }: { text: string }) {
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <View style={styles.box}>
      {paragraphs.map((p, i) => (
        <Text key={i} style={styles.text}>
          {p}
        </Text>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2] },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color.ink },
})
