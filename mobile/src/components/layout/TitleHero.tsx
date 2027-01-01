import { StyleSheet, Text, View } from 'react-native'

import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'

const PIN_WIDTH = 104

export type TitleHeroProps = {
  title: string
  subtitle?: string
}

/** The top of a list page: its name in white over the scene, with Pin standing behind the sheet at the right. */
export function TitleHero({ title, subtitle }: TitleHeroProps) {
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text role="heading" style={styles.title}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.pin}>
        <PinPicture width={PIN_WIDTH} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexGrow: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: tokens.space[2], paddingLeft: tokens.space[5], paddingRight: tokens.space[2] },
  words: { flex: 1, gap: 2, paddingTop: tokens.space[3], paddingBottom: tokens.space[5] },
  title: { ...text.display, color: tokens.color.surface },
  subtitle: { ...text.strong, color: tokens.color.surface },
  // Pin's wheels go under the sheet.
  pin: { marginBottom: -tokens.space[3] },
})
