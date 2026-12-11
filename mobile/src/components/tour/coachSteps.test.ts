import { rainbowMilk } from '../../testing/fakeApi'
import { homeCoachSteps } from './coachSteps'

const targets = (steps: ReturnType<typeof homeCoachSteps>) => steps.map((step) => step.target)

describe('homeCoachSteps', () => {
  it('runs all four steps on a suggestion not yet finished', () => {
    expect(targets(homeCoachSteps(rainbowMilk()))).toEqual(['suggestion', 'stars', 'achievements', 'explore'])
  })

  it('leaves out the stars step once the suggestion is finished', () => {
    expect(targets(homeCoachSteps(rainbowMilk({ status: 'finished' })))).toEqual(['suggestion', 'achievements', 'explore'])
  })

  it('runs only the last two steps without a suggestion', () => {
    expect(targets(homeCoachSteps(null))).toEqual(['achievements', 'explore'])
  })
})
