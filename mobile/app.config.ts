import { type ExpoConfig } from 'expo/config'

// The app's identity and native settings. The bundle id is provisional: confirm it before the first store build.
const BUNDLE_ID = 'com.oursummer.app'

// The `blue` token (the scene's sky behind Pin) and SPLASH_PIN_WIDTH (src/theme/tokens.ts, src/components/splash/splashArt.ts): this file can't import app code.
export const SPLASH_BACKGROUND = '#d6e5f6'
export const SPLASH_PIN_WIDTH = 200

const config: ExpoConfig = {
  name: 'Our Summer',
  slug: 'our-summer',
  version: '1.0.0',
  // Portrait, except the lab, which turns to landscape by itself (src/components/lab/practice/useLandscape.ts).
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'oursummer',
  // The app is light-only.
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    // No tracking: no NSUserTrackingUsageDescription, so the app never asks to track.
    infoPlist: {
      // iOS only lets a screen turn to an orientation listed here; the plugin below starts the app in portrait.
      UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait', 'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight'],
    },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // No advertising ID: the app never tracks.
    blockedPermissions: ['com.google.android.gms.permission.AD_ID'],
  },
  web: {
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      // The native splash: Pin on the sky colour, where the in-app splash then draws the scene around it
      // (src/components/splash/; docs/specs/mobile-splash-login-home.md, FR-2). splash.test.ts checks these values.
      'expo-splash-screen',
      {
        backgroundColor: SPLASH_BACKGROUND,
        image: './assets/images/pin@3x.png',
        imageWidth: SPLASH_PIN_WIDTH,
      },
    ],
    ['expo-screen-orientation', { initialOrientation: 'PORTRAIT_UP' }],
    'expo-font',
    'expo-localization',
    'expo-secure-store',
    'expo-image',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
}

export default config
