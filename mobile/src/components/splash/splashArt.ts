// What the native splash (app.config.ts, expo-splash-screen) and the in-app splash share, so the hand-over doesn't
// jump (docs/specs/mobile-splash-login-home.md, FR-2). app.config.ts can't import app code, so it repeats these
// values; splash.test.ts checks they agree.

/** Pin's width on both splashes, in points (expo-splash-screen's `imageWidth`). */
export const SPLASH_PIN_WIDTH = 200
