// Reanimated's own `react-native-reanimated/mock` throws under Jest in this version ("setCSSEventHandler is not
// available in JSReanimated"), so expo-router's test mock falls back to `{}` and gesture handler then calls
// `isSharedValue` on it. The app doesn't use Reanimated; this is the little gesture handler reads.
module.exports = {
  default: { createAnimatedComponent: (component) => component },
  isSharedValue: () => false,
  setGestureState: () => {},
}
