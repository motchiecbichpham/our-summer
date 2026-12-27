import { Stack } from 'expo-router'

// Route groups, so the stacks add no URL segment: their screens keep the web's paths (/chemistry-lab/:slug). The
// screens here are shared: each of the three tabs has its own stack of them, so a page opens over the screen it was
// opened from and Back (the header, Android, the iOS swipe) returns there. A tab's first page is in its own group:
// `(learn)/learn.tsx` (Home, at /learn; / is Start), `(practice)/practice.tsx`, `(stars)/achievements.tsx`.

// A link from outside the tabs opens in the first group by alphabet, so `(learn)` must sort first: that is why the
// Achievements tab's group is `(stars)`.

/** A tab's first page stays under any screen opened by a deep link, so Back returns to it. */
export const unstable_settings = {
  anchor: 'learn',
  practice: { anchor: 'practice' },
  stars: { anchor: 'achievements' },
}

export default function TabStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
