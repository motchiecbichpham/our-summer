import { Stack } from 'expo-router'

/** The Learn tab's stack: Home, then Life Science, Chemistry Lab and AI Basics screens push onto it. */
export default function LearnLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
