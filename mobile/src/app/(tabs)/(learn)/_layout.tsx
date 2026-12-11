import { Stack } from 'expo-router'

// A route group, so the Learn stack adds no URL segment: its screens keep the web's paths (/chemistry-lab/:slug).
// Home is `learn.tsx` at /learn (/ is Start).

/** Home stays under any screen opened by a deep link, so Back returns to it. */
export const unstable_settings = { initialRouteName: 'learn' }

/** The Learn tab's stack: Home, then Life Science, Chemistry Lab and AI Basics screens push onto it. */
export default function LearnLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
