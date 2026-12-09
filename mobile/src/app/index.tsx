import { StyleSheet, Text, View } from 'react-native'

import { en } from '../shared'
import { fontFamily } from '../theme/fonts'
import { tokens } from '../theme/tokens'

// Until the mobile i18n hook exists, the home screen reads the English name straight from the shared messages.
export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{en['mobile.appName']}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.bg },
  title: { fontSize: tokens.font.xl, fontFamily: fontFamily.extraBold, color: tokens.color.ink },
})
