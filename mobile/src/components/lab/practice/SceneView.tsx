import { StyleSheet, Text, View } from 'react-native'
import { WebView } from 'react-native-webview'

import { useI18n } from '../../../i18n/useI18n'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { embedUrl, isEmbedPage, sceneMessage } from './sceneGuard'
import { type SceneApi } from './useScene'

/** The bench's height on a phone: room for the table, with the shelf and the sheet below. */
export const SCENE_HEIGHT = 280

/**
 * The 3D bench: /embed.html of the API server in a WebView, locked to that page. Only its bridge messages are read,
 * and only when they come from it (docs/specs/mobile-app.md, "3D").
 */
export function SceneView({ scene }: { scene: SceneApi & { origin: string } }) {
  const { t } = useI18n()
  const { origin } = scene
  return (
    <View style={styles.box}>
      {/* `object`: the package's class defaults its extra props to `undefined`, which intersects to `never`. */}
      <WebView<object>
        ref={scene.webRef}
        testID="lab-scene"
        accessibilityLabel={t('labPractice.benchLabel')}
        source={{ uri: embedUrl(origin) }}
        originWhitelist={[origin]}
        onShouldStartLoadWithRequest={(request) => isEmbedPage(request.url, origin)}
        onMessage={(event) => {
          const message = sceneMessage(event.nativeEvent.url, event.nativeEvent.data, origin)
          if (message) scene.onMessage(message)
        }}
        onLoadEnd={scene.onLoadEnd}
        onError={scene.fail}
        onHttpError={scene.fail}
        onRenderProcessGone={scene.fail}
        // iOS drops the page under memory pressure: load it again (setup is sent on every load).
        onContentProcessDidTerminate={() => scene.webRef.current?.reload()}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        allowFileAccess={false}
        mixedContentMode="never"
        // The bench fills its page: a swipe over it scrolls the screen, not the page.
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        style={styles.web}
      />
      {scene.status === 'loading' ? (
        <Text role="status" style={styles.status}>
          {t('sim.loading3d')}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { height: SCENE_HEIGHT, borderRadius: tokens.radius.default, overflow: 'hidden', borderWidth: 1, borderColor: tokens.color.line, backgroundColor: tokens.color.bg },
  web: { flex: 1, backgroundColor: tokens.color.bg },
  status: { position: 'absolute', top: 0, left: 0, fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted, padding: tokens.space[3] },
})
