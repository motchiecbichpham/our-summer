// Summer Stars and levels (docs/specs/achievements.md, "API"). Mirrored in client/src/api/types.ts.

export type StarLevel = {
  level: number
  minStars: number
  /** The toy's hub_device name, in the request's language. */
  name: string
  tagline: string
  /** The toy's front-right view: /api/device-hub/:slug/images/front-right. */
  imageUrl: string
}

export type StarAwardKind = 'first' | 'clean' | 'faster' | 'recall'

export type StarAward = {
  kind: StarAwardKind
  stars: number
  contentKind: 'case' | 'experiment' | 'ai_lesson'
  contentSlug: string
  /** null when the content was removed (or is no longer published). */
  contentTitle: string | null
  awardedAt: string
}

export type StarSummary = {
  total: number
  /** The current level, 1 to 8. */
  level: number
  /** All 8 levels, in order. */
  levels: StarLevel[]
  /** Newest first, at most 10. */
  recent: StarAward[]
}

/** Returned with the save that finished an attempt. */
export type StarResult = {
  /** This attempt's new awards; may be empty. */
  awards: StarAward[]
  totalBefore: number
  totalAfter: number
  levelBefore: number
  levelAfter: number
}

/** One week of a student (docs/specs/mobile-achievements.md, section 6). */
export type WeeklyStars = {
  /** The week's Monday, YYYY-MM-DD. */
  weekStart: string
  studySeconds: number
  starsEarned: number
  /** Missions finished for the first time that week. */
  missionsFinished: number
  /** Always 7, Monday to Sunday. */
  days: { date: string; seconds: number }[]
}
