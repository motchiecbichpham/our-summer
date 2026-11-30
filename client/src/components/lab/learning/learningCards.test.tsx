import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type PredictionView, type RecallView, type WhatIfView } from '../../../api/types'
import { WhatHappenedCard } from '../practice/WhatHappenedCard'
import { GuessCard } from './GuessCard'
import { PredictionCard } from './PredictionCard'
import { RecallCard } from './RecallCard'
import { WhatIfPanel } from './WhatIfPanel'

const options = [
  { id: 'nothing', text: 'Nothing: it just gets wet' },
  { id: 'foam', text: 'Foam rises and pours out' },
  { id: 'hard', text: 'It turns hard like a stone' },
]
const prediction = (over: Partial<PredictionView> = {}): PredictionView => ({
  question: 'What will happen when you pour in the vinegar?',
  options,
  myGuess: null,
  correctOptionId: null,
  ...over,
})
const phenomenon = 'The vinegar reacts with the baking soda and makes carbon dioxide.'
const card = (view: PredictionView, extra: { signedIn?: boolean; folded?: boolean } = {}) =>
  renderToStaticMarkup(
    <PredictionCard
      slug="mini-volcano"
      prediction={view}
      phenomenon={phenomenon}
      signedIn={extra.signedIn ?? true}
      folded={extra.folded ?? false}
      onSignIn={() => {}}
    />,
  )

describe('PredictionCard', () => {
  it('asks for a guess first, without the answer', () => {
    const html = card(prediction())
    expect(html).toContain('Guess first: What will happen when you pour in the vinegar?')
    expect(html).toContain('Lock in my guess')
    expect(html).toContain('type="radio"')
    expect(html).not.toContain(phenomenon)
    expect(html).not.toContain('Right answer')
  })

  it('asks a signed-out student to sign in to guess', () => {
    expect(card(prediction(), { signedIn: false })).toContain('Sign in to guess')
  })

  it('marks a wrong guess and the right answer, then explains', () => {
    const html = card(prediction({ myGuess: { optionId: 'nothing', correct: false }, correctOptionId: 'foam' }))
    expect(html).toContain('Your guess')
    expect(html).toContain('✓ Right answer')
    expect(html).toContain('Not quite. Here&#x27;s what really happens:')
    expect(html).toContain(phenomenon)
    expect(html).toContain('is-wrong')
    expect(html).not.toContain('Lock in my guess')
  })

  it('opens the answer for a finished lab without a guess, with no "Your guess"', () => {
    const html = card(prediction({ correctOptionId: 'foam' }))
    expect(html).toContain(phenomenon)
    expect(html).not.toContain('Your guess')
  })

  it('stays folded while a "Remember it?" round waits above', () => {
    const html = card(prediction({ correctOptionId: 'foam' }), { folded: true })
    expect(html).toContain('Answer the check above first, or skip it.')
    expect(html).not.toContain(phenomenon)
  })
})

describe('RecallCard', () => {
  const recall: RecallView = {
    round: 2,
    questions: [
      { id: 'which-gas', text: 'Which gas makes the bubbles?', options: [{ id: 'oxygen', text: 'Oxygen' }, { id: 'carbon-dioxide', text: 'Carbon dioxide' }] },
      { id: 'soap-job', text: 'What does the dish soap do?', options: [{ id: 'traps-gas', text: 'It traps the gas in foam' }] },
    ],
  }
  it('shows the round, both questions, Skip and a Check that waits for both answers', () => {
    const html = renderToStaticMarkup(<RecallCard slug="mini-volcano" recall={recall} onChecked={() => {}} onSkipped={() => {}} />)
    expect(html).toContain('Remember it?')
    expect(html).toContain('Check 2 of 3')
    expect(html).toContain('1. Which gas makes the bubbles?')
    expect(html).toContain('2. What does the dish soap do?')
    expect(html).toContain('Skip for now')
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Check<\/button>/)
  })
})

describe('GuessCard (in the lab)', () => {
  it('picks the guess from before and offers "Keep it"', () => {
    const html = renderToStaticMarkup(
      <GuessCard
        prediction={{ question: 'What will happen?', options, myGuess: { optionId: 'foam', correct: true }, guessedInAttempt: null }}
        busy={false}
        onGuess={() => {}}
      />,
    )
    expect(html).toContain('Before you go on…')
    expect(html).toContain('Your guess from before')
    expect(html).toContain('Keep it →')
    expect(html).toMatch(/<input type="radio"[^>]*checked=""[^>]*value="foam"/)
  })

  it('asks for a first guess with "That\'s my guess"', () => {
    const html = renderToStaticMarkup(
      <GuessCard prediction={{ question: 'What will happen?', options, myGuess: null, guessedInAttempt: null }} busy={false} onGuess={() => {}} />,
    )
    expect(html).toContain('That&#x27;s my guess →')
    expect(html).not.toContain('Your guess from before')
  })
})

describe('WhatHappenedCard', () => {
  it('compares a wrong guess with what happened', () => {
    const html = renderToStaticMarkup(
      <WhatHappenedCard phenomenon={phenomenon} guess={{ text: 'Nothing: it just gets wet', correct: false }} onNext={() => {}} />,
    )
    expect(html).toContain('You guessed: Nothing: it just gets wet. Here&#x27;s what really happened:')
    expect(html.indexOf('You guessed')).toBeLessThan(html.indexOf(phenomenon))
  })

  it('says so when the guess was right, and nothing without a guess', () => {
    expect(
      renderToStaticMarkup(<WhatHappenedCard phenomenon={phenomenon} guess={{ text: 'Foam', correct: true }} onNext={() => {}} />),
    ).toContain('You guessed it: Foam ✓')
    expect(renderToStaticMarkup(<WhatHappenedCard phenomenon={phenomenon} onNext={() => {}} />)).not.toContain('You guessed')
  })
})

describe('WhatIfPanel', () => {
  const whatIf = (id: string, label: string, done: boolean): WhatIfView => ({
    id,
    label,
    question: 'What will you see?',
    options,
    remove: ['dish-soap'],
    swap: [],
    watch: { item: 'bottle-or-cup', instance: null },
    done,
    myGuess: null,
  })
  it('lists the What ifs, with ✓ on the done ones', () => {
    const html = renderToStaticMarkup(
      <WhatIfPanel whatIfs={[whatIf('no-soap', 'What if there’s no dish soap?', true), whatIf('salt', 'What if you use salt?', false)]} onStart={() => {}} />,
    )
    expect(html).toContain('Try a “What if?”')
    expect(html).toContain('What if there’s no dish soap?')
    expect(html.match(/✓ Done/g)).toHaveLength(1)
  })

  it('shows nothing for a lab without What ifs', () => {
    expect(renderToStaticMarkup(<WhatIfPanel whatIfs={[]} onStart={() => {}} />)).toBe('')
  })
})
