import { tabBarStyle } from './tabBar'
import { tokens } from './tokens'

describe('tabBarStyle', () => {
  it('drops the bottom padding so the active fill reaches the screen edge under the home indicator', () => {
    // The tab bar pads itself by the bottom safe-area inset; the active background is painted on the item
    // inside that padding, so any padding leaves an unfilled strip on iPhones without a home button.
    expect(tabBarStyle.paddingBottom).toBe(0)
  })

  it('keeps the sheet background and top border line', () => {
    expect(tabBarStyle.backgroundColor).toBe(tokens.color.sheet)
    expect(tabBarStyle.borderTopColor).toBe(tokens.color.line)
  })
})
