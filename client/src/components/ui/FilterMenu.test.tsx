import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FilterMenu, FilterOptions } from './FilterMenu'

const options = [
  { value: '1', label: 'Beginner' },
  { value: '2', label: 'Intermediate' },
  { value: 'pump', label: 'Water pump', swatch: { tone: 'amber' as const, symbol: '▲' } },
]

describe('FilterMenu', () => {
  it('shows the plain label when nothing is chosen', () => {
    const html = renderToStaticMarkup(
      <FilterMenu label="Difficulty" activeLabel="Difficulty · 0" options={options} selected={[]} onToggle={() => {}} />,
    )
    expect(html).toContain('>Difficulty<')
    expect(html).not.toContain('is-active')
    expect(html).toContain('aria-expanded="false"')
  })

  it('shows the count label and the active style when options are chosen', () => {
    const html = renderToStaticMarkup(
      <FilterMenu label="Difficulty" activeLabel="Difficulty · 2" options={options} selected={['1', '2']} onToggle={() => {}} />,
    )
    expect(html).toContain('Difficulty · 2')
    expect(html).toContain('is-active')
  })
})

describe('FilterOptions', () => {
  it('ticks exactly the chosen options and shows swatches', () => {
    const html = renderToStaticMarkup(
      <FilterOptions options={options} selected={['2']} onToggle={() => {}} />,
    )
    expect(html.match(/type="checkbox"/g)).toHaveLength(3)
    expect(html.match(/checked=""/g)).toHaveLength(1)
    expect(html).toMatch(/checked=""\/?>(<[^>]+>)*Intermediate/)
    expect(html).toContain('pill--amber')
  })
})
