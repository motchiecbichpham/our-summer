import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type ExperimentSummary } from '../../api/types'
import { ExperimentCard } from './ExperimentCard'

const volcano: ExperimentSummary = {
  id: 1,
  slug: 'mini-volcano',
  name: 'Mini volcano',
  shortDescription: 'Mix baking soda and vinegar.',
  coverImage: { url: '/api/experiments/mini-volcano/images/cover', alt: 'A bottle' },
  topic: 'acid_base',
  ageGroup: 'primary',
  difficulty: 1,
  estimatedMinutes: 15,
  stepCount: 3,
  materials: [
    { slug: 'bottle-or-cup', name: 'Bottle or cup', kind: 'equipment' },
    { slug: 'baking-soda', name: 'Baking soda', kind: 'ingredient' },
    { slug: 'food-colouring', name: 'Food colouring', kind: 'ingredient' },
    { slug: 'dish-soap', name: 'Dish soap', kind: 'ingredient' },
    { slug: 'vinegar', name: 'Vinegar', kind: 'ingredient' },
  ],
}

const render = (experiment: ExperimentSummary) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ExperimentCard experiment={experiment} />
    </MemoryRouter>,
  )

describe('ExperimentCard', () => {
  it('shows the topic, steps, time and a link to the detail page', () => {
    const html = render(volcano)
    expect(html).toContain('Acids &amp; bases')
    expect(html).toContain('3 steps · 15 min')
    expect(html).toContain('href="/chemistry-lab/mini-volcano"')
  })

  it('uses the singular for one step', () => {
    expect(render({ ...volcano, stepCount: 1 })).toContain('1 step · 15 min')
  })

  it('shows the difficulty, or the status pill in its place', () => {
    expect(render(volcano)).toContain('Beginner')
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ExperimentCard experiment={volcano} badge={<span>In progress</span>} />
      </MemoryRouter>,
    )
    expect(html).toContain('In progress')
    expect(html).not.toContain('Beginner')
  })
})
