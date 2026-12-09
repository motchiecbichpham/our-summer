import { StyleSheet, Text, View } from 'react-native'

import { en } from '../shared'

// Until the mobile i18n hook exists, the home screen reads the English name straight from the shared messages.
export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{en['mobile.appName']}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '600' },
})
