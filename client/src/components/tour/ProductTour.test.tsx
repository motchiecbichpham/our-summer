import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TourBubble } from './ProductTour'

const bubble = (number: number, total = 4) =>
  renderToStaticMarkup(
    <TourBubble
      step={{ id: 'stars', title: 'tour.stars.title', text: 'tour.stars.body' }}
      number={number}
      total={total}
      placement={{ top: 100, left: 40, side: 'below', arrowLeft: 60 }}
      onSkip={() => {}}
      onBack={() => {}}
      onNext={() => {}}
    />,
  )

describe('TourBubble', () => {
  it('is a labelled dialog with the title, the text and the count', () => {
    const html = bubble(2)
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('aria-labelledby="tour-title-stars"')
    expect(html).toContain('Summer Stars')
    expect(html).toContain('You never lose stars.')
    expect(html).toContain('2 of 4')
  })

  it('has no Back on the first step, and Let’s go on the last', () => {
    expect(bubble(1)).not.toContain('>Back<')
    expect(bubble(1)).toContain('Next →')
    expect(bubble(2)).toContain('>Back<')
    expect(bubble(4)).toContain('Let&#x27;s go')
    expect(bubble(4)).not.toContain('Next →')
    expect(bubble(1)).toContain('>Skip<')
  })
})
