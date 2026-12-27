// The 8 Summer Stars levels as GET /api/stars returns them in English: thresholds and taglines from
// server/db/seeds/026_star-levels.sql, toy names from the server/db/seeds/014_hub-toy-*.sql files.
import { type StarAward, type StarLevel, type StarSummary, type WeeklyStars } from '../shared'

const level = (n: number, minStars: number, slug: string, name: string, tagline: string): StarLevel => ({
  level: n,
  minStars,
  name,
  tagline,
  imageUrl: `/api/device-hub/${slug}/images/front-right?v=seed`,
})

export const starLevels: StarLevel[] = [
  level(1, 0, 'toy-wind-up-mouse', 'Wind-up Mouse', 'Just wound up and ready to go.'),
  level(2, 100, 'toy-spinning-top', 'Spinning Top', 'Your first finished mission got things spinning.'),
  level(3, 250, 'toy-rubber-duck-captain', 'Rubber Duck Captain', 'Steady through the bubbles.'),
  level(4, 400, 'toy-paper-plane-pilot', 'Paper Plane Pilot', 'Folding ideas into flight.'),
  level(5, 600, 'toy-tin-robot', 'Tin Robot', 'Gears turning, circuits humming.'),
  level(6, 850, 'toy-jack-in-the-box', 'Jack-in-the-Box', 'Full of surprises.'),
  level(7, 1200, 'toy-kite-dragon', 'Kite Dragon', "Riding the summer wind."),
  level(8, 1600, 'toy-rocket-astronaut', 'Rocket Astronaut', 'The whole toy box looks up to you.'),
]

export const starSummary = (total: number, level: number, recent: StarAward[] = []): StarSummary => ({
  total,
  level,
  levels: starLevels,
  recent,
})

/** A week as GET /api/stars/weekly returns it: `minutes` per day from Monday, the days left out are 0. */
export const weekOf = (monday: string, minutes: number[] = [], earned: Partial<WeeklyStars> = {}): WeeklyStars => {
  const days = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.parse(`${monday}T00:00:00Z`) + i * 24 * 3600 * 1000).toISOString().slice(0, 10),
    seconds: (minutes[i] ?? 0) * 60,
  }))
  return {
    weekStart: monday,
    studySeconds: days.reduce((sum, d) => sum + d.seconds, 0),
    starsEarned: 0,
    missionsFinished: 0,
    days,
    ...earned,
  }
}
