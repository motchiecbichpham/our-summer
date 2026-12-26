import { headerFit } from './headerFit'

describe('headerFit', () => {
  it('shows everything where there is room', () => {
    expect(headerFit(734, 1)).toEqual({ estimate: true, bar: true })
  })

  it('drops the estimated time first, then the progress bar', () => {
    // A small phone in landscape.
    expect(headerFit(667, 1)).toEqual({ estimate: false, bar: true })
    expect(headerFit(375, 1)).toEqual({ estimate: false, bar: false })
  })

  it('counts large system text as less room', () => {
    expect(headerFit(734, 1.3).estimate).toBe(false)
  })
})
