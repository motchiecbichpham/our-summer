import { type ExpoConfig } from 'expo/config'

// The app's identity and native settings. The bundle id is provisional: confirm it before the first store build.
const BUNDLE_ID = 'com.oursummer.app'

const config: ExpoConfig = {
  name: 'Our Summer',
  slug: 'our-summer',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'oursummer',
  // The app is light-only.
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    // No tracking: no NSUserTrackingUsageDescription, so the app never asks to track.
    infoPlist: {},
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
      'expo-splash-screen',
      {
        backgroundColor: '#208AEF',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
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
