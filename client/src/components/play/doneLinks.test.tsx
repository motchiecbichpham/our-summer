import { renderToStaticMarkup } from 'react-dom/server'
import { type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type AiSession, type LabSession } from '../../api/types'
import { AiCompletionDialog } from '../aiBasics/AiCompletionDialog'
import { LabCompletionDialog } from '../lab/practice/LabCompletionDialog'

const render = (node: ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)
const mainLink = (html: string) => /<a class="btn btn--pop btn--big" href="([^"]+)"/.exec(html)?.[1]
const done = { seconds: 60, mistakes: 0, bestSeconds: null, attempt: 1, stars: null, onAgain: () => {}, onWhatIf: () => {} }

describe('the main button once an activity is done', () => {
  it('goes back to the Chemistry Lab list from a lab', () => {
    const session = { experiment: { slug: 'mini-volcano', needsAdult: false }, safety: [], learning: { prediction: null, whatIfs: [] } } as unknown as LabSession
    expect(mainLink(render(<LabCompletionDialog {...done} session={session} />))).toBe('/chemistry-lab')
  })

  it("goes back to the lesson list, at the lesson's level, from an AI lesson", () => {
    const session = { lesson: { slug: 'is-it-ai', level: 'secondary', bigIdea: '' }, learning: { prediction: null, whatIfs: [] } } as unknown as AiSession
    expect(mainLink(render(<AiCompletionDialog {...done} session={session} />))).toBe('/ai-basics?level=secondary')
  })
})
