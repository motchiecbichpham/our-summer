import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { Button } from './Button'

const PIN_WIDTH = 92

export type StateAction = { label: string; onPress: () => void }

export type EmptyStateProps = {
  title: string
  body?: string
  action?: StateAction
}

/** The real empty state of a screen (the web spec's text), with Pin; never filler content. */
export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.box}>
      <PinPicture width={PIN_WIDTH} />
      <Text role="heading" style={styles.title}>
        {title}
      </Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {action ? <Button label={action.label} onPress={action.onPress} variant="secondary" /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: tokens.space[3], paddingVertical: tokens.space[6] },
  title: { ...text.heading, textAlign: 'center' },
  body: { ...text.body, textAlign: 'center' },
})
