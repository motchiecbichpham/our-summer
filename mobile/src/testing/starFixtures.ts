// The 8 Summer Stars levels as GET /api/stars returns them in English: thresholds and taglines from
// server/db/seeds/026_star-levels.sql, toy names from the server/db/seeds/014_hub-toy-*.sql files.
import { type StarAward, type StarLevel, type StarSummary } from '../shared'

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
