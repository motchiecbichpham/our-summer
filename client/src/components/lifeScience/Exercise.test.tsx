import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type LifeScienceExerciseDetail } from '../../api/types'
import { AgeRangeFilter } from './AgeRangeFilter'
import { ExerciseCard } from './ExerciseCard'
import { ExerciseDetailView } from './ExerciseDetail'
import { exerciseQueryCodec } from './exerciseQuery'
import { LifeTabs } from './LifeTabs'

// Seeded exercise 11 (docs/life-science/exercises/exercises-03-08.json).
const whoAmI: LifeScienceExerciseDetail = {
  id: 11,
  slug: 'who-am-i',
  name: 'Who am I?',
  task: 'I have eight legs, but I do not spin a web to catch food. I hide in a flower that matches my colour. Who am I: a moth, a crab spider or a bullfrog?',
  coverImage: { url: '/api/life-science-exercises/who-am-i/images/cover?v=abcdef123456', alt: 'A large yellow flower with a question mark above it and two eyes peeking out' },
  topic: 'animals',
  ageRange: '6-8',
  difficulty: 2,
  kind: 'riddle',
  durationMinutes: null,
  answer: 'A crab spider.',
  questions: [
    { type: 'text', prompt: 'Who am I? Write my name.', accept: ['crab spider'] },
    // From seeded exercise 7, to have both kinds of question.
    { type: 'choice', prompt: 'What does the plant need?', options: ['Sunlight', 'A sock', 'Water', 'A spoon'], correct: [0, 2] },
  ],
  credit: {
    title: 'Where Am I?',
    people: 'written by Priya Venkatesh, illustrated by Karthikeyan S., published by Pratham Books on StoryWeaver, © Pratham Books, 2018',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://freekidsbooks.org/wp-content/uploads/2019/10/Where-am-i-Pratham-FKB_stories.pdf',
    adapted: true,
  },
}

const render = (node: React.ReactNode, at = '/life-science/exercises') =>
  renderToStaticMarkup(<MemoryRouter initialEntries={[at]}>{node}</MemoryRouter>)

describe('ExerciseCard', () => {
  it('shows the cover from the API, the category, age range, difficulty and kind, and links to the exercise', () => {
    const html = render(<ExerciseCard exercise={whoAmI} />)
    expect(html).toContain('src="/api/life-science-exercises/who-am-i/images/cover?v=abcdef123456"')
    expect(html).toContain('>Animals<')
    expect(html).toContain('★★☆')
    expect(html).toContain('Ages 6–8 · Riddle')
    expect(html).toContain('href="/life-science/exercises/who-am-i"')
  })

  it('adds the time of an investigation, and names the living things category', () => {
    const html = render(<ExerciseCard exercise={{ ...whoAmI, topic: 'living_things', kind: 'investigate', durationMinutes: 10080 }} />)
    expect(html).toContain('Investigation · 7 days')
    expect(html).toContain('Living things &amp; cells')
  })
})

describe('ExerciseDetailView', () => {
  const view = (result: Parameters<typeof ExerciseDetailView>[0]['result']) => render(<ExerciseDetailView result={result} onRetry={() => {}} />)

  it('shows the task and the credit, and keeps the answer hidden', () => {
    const html = view({ data: whoAmI })
    expect(html).toContain('I have eight legs')
    expect(html).toContain('Show the answer')
    expect(html).not.toContain('A crab spider.')
    expect(html).toContain('Adapted from &quot;Where Am I?&quot;')
    expect(html).toContain('href="https://creativecommons.org/licenses/by/4.0/"')
    expect(html).toContain(`href="${whoAmI.credit.sourceUrl}"`)
  })

  it('has a field to type in, boxes to tick, and a check button that waits for every answer', () => {
    const html = view({ data: whoAmI })
    expect(html).toContain('Who am I? Write my name.')
    expect(html).toMatch(/<input[^>]*type="text"/)
    expect(html.match(/type="checkbox"/g)).toHaveLength(4)
    expect(html).toContain('Choose all that fit.')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Check my answers/)
  })

  it('shows loading, not found and error states', () => {
    expect(view(null)).toContain('Loading the exercise')
    expect(view({ notFound: true })).toContain('href="/life-science/exercises"')
    expect(view({ error: 'boom' })).toContain('Try again')
  })
})

describe('the exercise list controls', () => {
  it('marks the open tab and the chosen age', () => {
    expect(render(<LifeTabs />)).toMatch(/is-active"[^>]*>Exercises/)
    expect(render(<LifeTabs />, '/life-science')).toMatch(/is-active"[^>]*>Courses/)
    expect(render(<AgeRangeFilter selected={['6-8']} onSelect={() => {}} />)).toMatch(/aria-pressed="true"[^>]*>Ages 6–8/)
    expect(render(<AgeRangeFilter selected={[]} onSelect={() => {}} />)).toMatch(/aria-pressed="true"[^>]*>All ages/)
  })

  it('reads known age ranges and the page from the URL, and writes them back', () => {
    const query = exerciseQueryCodec.parse(new URLSearchParams('age=6-8,99,3-5&page=2&q=moth'))
    expect(query).toMatchObject({ slugs: ['3-5', '6-8'], page: 2, q: '' })
    expect(exerciseQueryCodec.toSearch(query)).toBe('?age=3-5,6-8&page=2')
  })
})
