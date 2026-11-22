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

  it('shows 3 materials and "+2 more" with the rest in the tooltip', () => {
    const html = render(volcano)
    expect(html).toContain('Bottle or cup')
    expect(html).toContain('Food colouring')
    expect(html).toContain('+2 more')
    expect(html).toContain('title="Dish soap, Vinegar"')
    expect(html).toContain('pill--blue')
    expect(html).toContain('pill--mint')
  })

  it('shows up to 4 materials without an overflow pill, and none when empty', () => {
    expect(render({ ...volcano, materials: volcano.materials.slice(0, 4) })).not.toContain('more')
    expect(render({ ...volcano, materials: [] })).not.toContain('case-card__devices')
  })
})
