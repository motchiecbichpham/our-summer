import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type StarSummary } from '../../api/types'
import { LevelCard, StarChip } from './LevelCard'
import { StarsContext } from './starsContext'

const level = (n: number, minStars: number, name: string) => ({
  level: n,
  name,
  tagline: '',
  minStars,
  imageUrl: `/api/toys/${n}`,
})
const summary = {
  total: 200,
  level: 2,
  levels: [level(1, 0, 'Wooden Duck'), level(2, 100, 'Spinning Top'), level(3, 300, 'Tin Robot')],
  recent: [],
} as unknown as StarSummary

const render = (node: React.ReactNode, value: StarSummary | null) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <StarsContext.Provider value={{ summary: value, reload: () => undefined }}>{node}</StarsContext.Provider>
    </MemoryRouter>,
  )

describe('LevelCard', () => {
  it('shows the level, the toy, what is left and the bar to the next toy', () => {
    const html = render(<LevelCard />, summary)
    expect(html).toContain('Level 2')
    expect(html).toContain('100 stars to go')
    expect(html).toContain('/api/toys/2')
    expect(html).toContain('aria-label="Tin Robot: 200 of 300 stars"')
  })

  it('says the toy box is awake at the top level', () => {
    expect(render(<LevelCard />, { ...summary, total: 999, level: 3 })).toContain('The whole toy box is awake!')
  })

  it('shows nothing signed out or when the stars could not load', () => {
    expect(render(<LevelCard />, null)).toBe('')
    expect(render(<StarChip />, null)).toBe('')
  })
})

describe('StarChip', () => {
  it('names the total for a screen reader', () => {
    expect(render(<StarChip />, summary)).toContain('aria-label="200 Summer Stars"')
  })
})
