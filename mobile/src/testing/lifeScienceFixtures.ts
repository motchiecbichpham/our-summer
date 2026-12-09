// The seeded Life Science courses (server/db/seeds/040_life-science-courses.sql, docs/life-science/) as the API returns them.
import { type LifeScienceCourseDetail, type LifeScienceCourseSummary } from '../shared'

const cover = (slug: string, alt: string) => ({ url: `/api/life-science-courses/${slug}/images/cover`, alt })

export const howASeedGrows: LifeScienceCourseSummary = {
  id: 1,
  slug: 'how-a-seed-grows',
  name: 'How a seed grows',
  shortDescription:
    'Follow a bean seed from a tiny seed to a young plant, and find out what it needs: water, air, warmth and light.',
  coverImage: cover(
    'how-a-seed-grows',
    'Four pots in a row showing a seed growing into a small plant, with a sun and a watering can',
  ),
  topic: 'plants',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 20,
  lessonCount: 4,
}

export const whereAnimalsLive: LifeScienceCourseSummary = {
  id: 2,
  slug: 'where-animals-live',
  name: 'Where animals live',
  shortDescription:
    'Visit a forest, a pond and a desert, and see how a fox, a frog and a camel are built for the place they live.',
  coverImage: cover(
    'where-animals-live',
    'A scene split into a forest with a fox, a pond with a frog and a desert with a camel',
  ),
  topic: 'animals',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 20,
  lessonCount: 4,
}

export const howYourHeartPumps: LifeScienceCourseSummary = {
  id: 3,
  slug: 'how-your-heart-pumps',
  name: 'How your heart pumps',
  shortDescription:
    'Your heart is a muscle about the size of your fist. Find out how it pumps blood all around your body, day and night.',
  coverImage: cover('how-your-heart-pumps', 'A smiling heart pushing red and blue arrows through tubes around it'),
  topic: 'human_body',
  ageGroup: 'primary',
  difficulty: 2,
  estimatedMinutes: 25,
  lessonCount: 4,
}

export const courseList = (items: LifeScienceCourseSummary[], page = 1, totalPages = 1, total = items.length) => ({
  items,
  page,
  pageSize: 12,
  total,
  totalPages,
})

/** How a seed grows as the detail endpoint returns it (English). */
export const seedDetail = (changes: Partial<LifeScienceCourseDetail> = {}): LifeScienceCourseDetail => ({
  id: howASeedGrows.id,
  slug: howASeedGrows.slug,
  name: howASeedGrows.name,
  shortDescription: howASeedGrows.shortDescription,
  coverImage: howASeedGrows.coverImage,
  topic: howASeedGrows.topic,
  ageGroup: howASeedGrows.ageGroup,
  difficulty: howASeedGrows.difficulty,
  estimatedMinutes: howASeedGrows.estimatedMinutes,
  lessons: [
    { position: 1, title: 'What is inside a seed' },
    { position: 2, title: 'Water wakes the seed up' },
    { position: 3, title: 'Roots go down, the shoot goes up' },
    { position: 4, title: 'Leaves make food from sunlight' },
  ],
  ...changes,
})
