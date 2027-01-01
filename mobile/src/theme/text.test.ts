import { centred, text } from './text'

describe('centred', () => {
  it('gives a title the room its font needs, so its letters are not pushed up', () => {
    for (const style of [text.button, text.cardTitle, text.heading, text.lead, text.display]) {
      expect(centred(style).lineHeight).toBeGreaterThanOrEqual(style.fontSize * 1.602)
      expect(centred(style)).toMatchObject({ fontFamily: style.fontFamily, fontSize: style.fontSize, color: style.color })
    }
  })
})
