import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FactTiles, ProgressBar } from '.'

describe('ProgressBar', () => {
  it('reads its value and name', () => {
    const html = renderToStaticMarkup(<ProgressBar value={2} max={9} label="Lessons finished" />)
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-label="Lessons finished"')
    expect(html).toContain('aria-valuenow="2"')
    expect(html).toContain('aria-valuemax="9"')
  })

  it('never draws past the end, and is empty when there is nothing to do', () => {
    expect(renderToStaticMarkup(<ProgressBar value={12} max={9} label="x" />)).toContain('width:100%')
    expect(renderToStaticMarkup(<ProgressBar value={0} max={0} label="x" />)).toContain('width:0%')
  })
})

describe('FactTiles', () => {
  it('shows each fact with a hidden icon', () => {
    const html = renderToStaticMarkup(<FactTiles facts={[{ icon: 'clock', text: '15 min', tone: 'sky' }]} />)
    expect(html).toContain('15 min')
    expect(html).toContain('aria-hidden="true"')
  })
})
