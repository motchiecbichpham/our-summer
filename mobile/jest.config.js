const expoPreset = require('jest-expo/jest-preset')

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // Gesture handler's native module mocks (the AI Basics Sort board drags cards).
  setupFiles: ['<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js'],
  // `@shared/*` is client/src, the same alias as tsconfig.json, babel.config.js and metro.config.js.
  moduleNameMapper: {
    '^@shared/(.*)$': '<rootDir>/../client/src/$1',
    // See the file: the shipped Reanimated mock throws under Jest, and gesture handler reads it.
    '^react-native-reanimated/mock$': '<rootDir>/src/testing/reanimatedMock.js',
    // The icon set (src/components/ui/Icon.tsx): its CommonJS build, as Jest skips transforming the .mjs one.
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  // Shared client files get Babel helpers (`@babel/runtime/...`) that only this project's node_modules has.
  moduleDirectories: ['node_modules', '<rootDir>/node_modules'],
  // jest-expo's list, plus @formatjs: the Intl polyfills (src/polyfills/intl.ts) ship as ES modules only.
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
    pattern.startsWith('/node_modules/(?!(') ? pattern.replace('/node_modules/(?!(', '/node_modules/(?!(@formatjs|') : pattern,
  ),
}
