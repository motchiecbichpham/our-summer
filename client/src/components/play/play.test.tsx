import { renderToStaticMarkup } from 'react-dom/server'
import { type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { DoneDialog } from './DoneDialog'
import { PlayExit, PlayProgress, PlayTimer, PlayTool } from './PlayBar'

const render = (node: ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)

describe('PlayProgress', () => {
  it('draws one segment per step, the done ones first and then the next one', () => {
    const html = render(<PlayProgress done={1} total={3} label="Steps" text="Step 1 of 3" />)
    expect(html).toContain('<span class="is-done"></span><span class="is-next"></span><span></span>')
    expect(html).toContain('aria-valuenow="1"')
    expect(html).toContain('aria-valuetext="Step 1 of 3"')
  })

  it('has no next step once all are done', () => {
    expect(render(<PlayProgress done={3} total={3} label="Steps" text="Done" />)).not.toContain('is-next')
  })

  it('becomes one bar when there are too many steps to tell apart', () => {
    const html = render(<PlayProgress done={5} total={10} tone="sun" label="Cards" text="5 of 10" />)
    expect(html).toContain('play-progress__track--sun')
    expect(html).toContain('style="width:50%"')
  })
})

describe('the bar', () => {
  it('leaves to My labs by a named link', () => {
    expect(render(<PlayExit />)).toMatch(/<a[^>]*aria-label="[^"]+"[^>]*href="\/practice"|<a[^>]*href="\/practice"[^>]*aria-label="[^"]+"/)
  })

  it('shows the time and the estimate', () => {
    const html = render(<PlayTimer seconds={65} minutes={15} label="Time" />)
    expect(html).toContain('dateTime="PT65S"')
    expect(html).toContain('15')
  })

  it('keeps the label of an icon button in the page for screen readers', () => {
    expect(render(<PlayTool icon="shield" label="Safety" />)).toContain('<span class="play-tool__label">Safety</span>')
  })
})

describe('DoneDialog', () => {
  it('is named by its title', () => {
    const html = render(<DoneDialog title="Experiment done!">Well done</DoneDialog>)
    const id = /aria-labelledby="([^"]+)"/.exec(html)?.[1]
    expect(html).toContain(`<h2 id="${id}" class="done__title">Experiment done!</h2>`)
    expect(html).toContain('Well done')
  })
})
