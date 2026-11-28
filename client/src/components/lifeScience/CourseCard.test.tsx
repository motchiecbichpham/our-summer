import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type LifeScienceCourseSummary } from '../../api/types'
import { CourseCard } from './CourseCard'

// The first seeded course (docs/life-science/001-how-a-seed-grows.md).
const seed: LifeScienceCourseSummary = {
  id: 1,
  slug: 'how-a-seed-grows',
  name: 'How a seed grows',
  shortDescription: 'Follow a bean seed from a tiny seed to a young plant, and find out what it needs: water, air, warmth and light.',
  coverImage: {
    url: '/api/life-science-courses/how-a-seed-grows/images/cover?v=abcdef123456',
    alt: 'Four pots in a row showing a seed growing into a small plant, with a sun and a watering can',
  },
  topic: 'plants',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 20,
  lessonCount: 4,
}

const render = (course: LifeScienceCourseSummary) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <CourseCard course={course} />
    </MemoryRouter>,
  )

describe('CourseCard', () => {
  it('shows the cover, topic, name, age, difficulty, minutes and lessons, and links to the course', () => {
    const html = render(seed)
    expect(html).toContain('src="/api/life-science-courses/how-a-seed-grows/images/cover?v=abcdef123456"')
    expect(html).toContain('alt="Four pots in a row')
    expect(html).toContain('>Plants<')
    expect(html).toContain('How a seed grows')
    expect(html).toContain('Primary')
    expect(html).toContain('★☆☆')
    expect(html).toContain('Beginner')
    expect(html).toContain('4 lessons · 20 min')
    expect(html).toContain('href="/life-science/how-a-seed-grows"')
  })

  it('uses the singular for one lesson and shows three stars for advanced', () => {
    const html = render({ ...seed, lessonCount: 1, difficulty: 3 })
    expect(html).toContain('1 lesson · 20 min')
    expect(html).toContain('★★★')
    expect(html).toContain('Advanced')
  })

  it.each([
    ['animals', 'Animals'],
    ['human_body', 'Human body'],
    ['ecosystems_life_cycles', 'Ecosystems &amp; life cycles'],
  ] as const)('labels the %s topic', (topic, label) => {
    expect(render({ ...seed, topic })).toContain(`>${label}<`)
  })
})
