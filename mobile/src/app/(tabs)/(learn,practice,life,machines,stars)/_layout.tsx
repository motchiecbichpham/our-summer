import { Stack } from 'expo-router'

// Route groups, so the stacks add no URL segment: their screens keep the web's paths (/chemistry-lab/:slug). The
// screens here are shared: each tab has its own stack of them, so a page opens over the screen it was opened from and
// Back (the button, Android, the iOS swipe) returns there. A tab's first page is in its own group: `(learn)/learn.tsx`
// (Home, at /learn; / is Start), `(practice)/practice.tsx`, `(life)/life-science/`, `(machines)/ai-basics/`,
// `(stars)/achievements.tsx`.

// A link from outside the tabs opens in the first group by alphabet, so `(learn)` must sort first: that is why the
// groups of the AI and Toy box tabs are `(machines)` and `(stars)`.

/** A tab's first page stays under any screen opened by a deep link, so Back returns to it. */
export const unstable_settings = {
  anchor: 'learn',
  practice: { anchor: 'practice' },
  life: { anchor: 'life-science/index' },
  machines: { anchor: 'ai-basics/index' },
  stars: { anchor: 'achievements' },
}

export default function TabStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
