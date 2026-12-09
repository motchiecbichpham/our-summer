import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../i18n/useI18n'
import { fontFamily } from '../theme/fonts'
import { tokens } from '../theme/tokens'

export default function HomeScreen() {
  const { t } = useI18n()
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{t('mobile.appName')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.bg },
  title: { fontSize: tokens.font.xl, fontFamily: fontFamily.extraBold, color: tokens.color.ink },
})
