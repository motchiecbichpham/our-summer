import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Button } from './Button'

export type StateAction = { label: string; onPress: () => void }

export type EmptyStateProps = {
  title: string
  body?: string
  action?: StateAction
}

/** The real empty state of a screen (the web spec's text), never filler content. */
export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.box}>
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {action ? <Button label={action.label} onPress={action.onPress} variant="ghost" /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: tokens.space[3], paddingVertical: tokens.space[6], paddingHorizontal: tokens.space[4] },
  title: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink, textAlign: 'center' },
  body: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'], textAlign: 'center' },
})
