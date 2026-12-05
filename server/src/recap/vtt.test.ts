import { describe, expect, it } from 'vitest'
import { toVtt, vttTime } from './vtt.js'

describe('toVtt', () => {
  it('formats timestamps', () => {
    expect(vttTime(0)).toBe('00:00:00.000')
    expect(vttTime(62.5)).toBe('00:01:02.500')
  })

  it('writes one cue per caption, keeping each on one line', () => {
    expect(toVtt([{ start: 0, end: 1.25, text: 'Hi --> there\nfriend' }])).toBe(
      'WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.250\nHi → there friend\n',
    )
  })
})
