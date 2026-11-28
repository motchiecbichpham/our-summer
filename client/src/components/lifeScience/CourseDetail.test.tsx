import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NotFoundError } from '../../api/caseStudies'
import { fetchCourse } from '../../api/lifeScience'
import { type LifeScienceCourseDetail } from '../../api/types'
import { DetailCoverMedia } from '../detail/DetailHeader'
import { CourseDetailView } from './CourseDetail'
import { loadCourse } from './courseLoad'

// The first seeded course (docs/life-science/001-how-a-seed-grows.md).
const seed: LifeScienceCourseDetail = {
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
  lessons: [
    { position: 1, title: 'What is inside a seed' },
    { position: 2, title: 'Water wakes the seed up' },
    { position: 3, title: 'Roots go down, the shoot goes up' },
    { position: 4, title: 'Leaves make food from sunlight' },
  ],
}

const render = (node: React.ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)
const view = (result: Parameters<typeof CourseDetailView>[0]['result'], listSearch = '') =>
  render(<CourseDetailView result={result} listSearch={listSearch} onRetry={() => {}} />)

describe('CourseDetailView', () => {
  it('T-4: shows the header, meta line and an ordered list of the 4 lesson titles in order', () => {
    const html = view({ data: seed })
    expect(html).toContain('<h1 class="title case-detail__title">How a seed grows</h1>')
    expect(html).toContain('>Plants<')
    expect(html).toContain('alt="Four pots in a row')
    expect(html).toContain('Follow a bean seed')
    expect(html).toMatch(/20 min · 4 lessons · Primary · <span[^>]*aria-hidden="true">★☆☆<\/span>/)
    expect(html).toContain('<span class="visually-hidden">Beginner</span>')
    expect(html).toContain("What you&#x27;ll learn")
    const list = html.match(/<ol class="course-lessons"[^]*?<\/ol>/)?.[0] ?? ''
    const titles = [...list.matchAll(/<p class="course-lessons__title">([^<]*)<\/p>/g)].map((m) => m[1])
    expect(titles).toEqual(seed.lessons.map((l) => l.title))
  })

  it('T-4: the lessons are plain text, the coming-soon line shows, and there is no start button', () => {
    const html = view({ data: seed })
    const list = html.match(/<ol class="course-lessons"[^]*?<\/ol>/)?.[0] ?? ''
    expect(list).not.toMatch(/<a |<button/)
    expect(html).toContain('Lessons are coming soon.')
    expect(html).not.toContain('<button')
    expect(html).not.toContain('case-detail__aside')
  })

  it('uses the singular for one lesson', () => {
    expect(view({ data: { ...seed, lessons: seed.lessons.slice(0, 1) } })).toContain('20 min · 1 lesson · Primary')
  })

  it('T-5: loading shows a busy header skeleton and 4 lesson-row skeletons', () => {
    const html = view(null)
    expect(html).toContain('aria-busy="true"')
    expect(html.match(/course-lessons__skeleton/g)).toHaveLength(4)
  })

  it('T-5: not found shows the message and the back link', () => {
    const html = view({ notFound: true })
    expect(html).toContain('We couldn&#x27;t find this course.')
    expect(html.match(/href="\/life-science"/g)?.length).toBeGreaterThanOrEqual(2)
  })

  it('T-5: an error shows the message and a Try again button', () => {
    const html = view({ error: 'Request failed (500)' })
    expect(html).toContain('We couldn&#x27;t load the course.')
    expect(html).toMatch(/<button[^>]*>Try again<\/button>/)
  })

  it('T-6: the back link returns to the list page the child came from, or to the first page', () => {
    expect(view({ data: seed }, '?page=2')).toContain('class="case-detail__back" href="/life-science?page=2"')
    expect(view({ data: seed })).toContain('class="case-detail__back" href="/life-science"')
  })
})

describe('DetailCoverMedia', () => {
  it('T-5: a broken cover shows the alt text on a neutral background', () => {
    const html = render(<DetailCoverMedia name={seed.name} cover={seed.coverImage} failed altOnError onError={() => {}} />)
    expect(html).toContain('<div class="case-card__fallback case-card__fallback--alt">Four pots in a row')
    expect(html).not.toContain('<img')
  })
})

describe('loadCourse', () => {
  afterEach(() => vi.unstubAllGlobals())

  const stubFetch = (status: number, body: unknown) => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  it('asks the API for the course in the chosen language', async () => {
    const fetchMock = stubFetch(200, seed)
    expect(await loadCourse('how-a-seed-grows', 'vi')).toEqual({ data: seed })
    expect(fetchMock).toHaveBeenCalledWith('/api/life-science-courses/how-a-seed-grows?lang=vi', expect.anything())
  })

  it('maps a 404 to not found', async () => {
    stubFetch(404, { error: 'Course not found' })
    expect(await loadCourse('unknown-slug', 'en')).toEqual({ notFound: true })
  })

  it('maps a 500 to an error, and each call (Try again) asks the API again', async () => {
    const fetchMock = stubFetch(500, { error: 'Could not load the course' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await loadCourse('how-a-seed-grows', 'en')).toEqual({ error: 'Request failed (500)' })
    await loadCourse('how-a-seed-grows', 'en')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('fetchCourse throws NotFoundError on 404', async () => {
    stubFetch(404, {})
    await expect(fetchCourse('x', 'en')).rejects.toBeInstanceOf(NotFoundError)
  })
})
