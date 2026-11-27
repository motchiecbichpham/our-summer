import { describe, expect, it } from 'vitest'
import { STAR_VALUES as serverValues } from '../../../../server/src/stars/award'
import { STAR_VALUES } from './starRules'

describe('star rules contract', () => {
  it('shows the values the server awards', () => {
    expect(STAR_VALUES).toEqual(serverValues)
  })
})
