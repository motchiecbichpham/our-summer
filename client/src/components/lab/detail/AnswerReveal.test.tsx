import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AnswerReveal } from './AnswerReveal'

const phenomenon = 'The foam rises and pours out.'

describe('AnswerReveal', () => {
  it('starts folded, with the guess line and a collapsed button', () => {
    const html = renderToStaticMarkup(<AnswerReveal phenomenon={phenomenon} startOpen={false} />)
    expect(html).toContain('What happens and why')
    expect(html).toContain('Guess first: what do you think will happen?')
    expect(html).toContain('Show the answer')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain(phenomenon)
  })

  it('starts open once the experiment is finished', () => {
    const html = renderToStaticMarkup(<AnswerReveal phenomenon={phenomenon} startOpen />)
    expect(html).toContain(phenomenon)
    expect(html).toContain('aria-expanded="true"')
    expect(html).not.toContain('Guess first')
  })

  it('links the button to the answer region', () => {
    const html = renderToStaticMarkup(<AnswerReveal phenomenon={phenomenon} startOpen={false} />)
    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1]
    expect(controls).toBeTruthy()
    expect(html).toContain(`id="${controls}"`)
  })
})
