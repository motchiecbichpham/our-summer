import { describe, expect, it } from 'vitest'
import { recapProblems } from '../content/validateRecap.js'
import { narrationOf, type ScriptLine } from './script.js'
import { steadyAlignment } from './testAlignment.js'
import { CAPTION_MAX_CHARS, captionSpans, timeNarration } from './timing.js'

const LINES: ScriptLine[] = [
  { pose: 'talk', text: 'Hi, it’s Pin! Remember our fruit sorter?' },
  { pose: 'think', text: 'Why did it call apples tomatoes?' },
  { stop: 1 },
  { pose: 'point', text: 'It had never seen an apple.' },
  { stop: 2 },
  { pose: 'nod', text: 'Data is food for AI.' },
]

describe('captionSpans', () => {
  it('splits a line into sentences', () => {
    const text = 'Hi, it’s Pin! Remember our fruit sorter?'
    expect(captionSpans(text).map((s) => text.slice(s.start, s.end))).toEqual(['Hi, it’s Pin!', 'Remember our fruit sorter?'])
  })

  it('keeps French spaced punctuation with its sentence', () => {
    const text = 'Salut, c’est Pin ! Tu te souviens ?'
    expect(captionSpans(text).map((s) => text.slice(s.start, s.end))).toEqual(['Salut, c’est Pin !', 'Tu te souviens ?'])
  })

  it('splits a long sentence into lines no longer than the limit, losing no words', () => {
    const text =
      'An AI program learns patterns from lots of examples, then uses them on things it has never seen, even in places nobody showed it before.'
    const parts = captionSpans(text).map((s) => text.slice(s.start, s.end))
    expect(parts.length).toBeGreaterThan(1)
    expect(parts.every((p) => p.length <= CAPTION_MAX_CHARS)).toBe(true)
    expect(parts.join(' ')).toBe(text)
  })
})

describe('timeNarration', () => {
  it('times captions, stops and cues from the character timings', () => {
    const text = narrationOf(LINES)
    const timing = timeNarration(LINES, steadyAlignment(text, 0.1))
    expect(timing.transcript).toBe(text)
    expect(timing.captions.map((c) => c.text).join(' ')).toBe(text)
    expect(timing.cues.map((c) => c.pose)).toEqual(['talk', 'think', 'point', 'nod'])
    expect(timing.cues[0]?.at).toBe(0)
    // Stop 1 comes just after "tomatoes?" ends, before "It had" starts.
    const stop1Char = text.indexOf('It had')
    expect(timing.stops[0]).toBeGreaterThan((stop1Char - 1) * 0.1)
    expect(timing.stops[0]).toBeLessThanOrEqual(stop1Char * 0.1 + 0.2)
    expect(timing.stops[1]).toBeGreaterThan(timing.stops[0] ?? 0)
    expect(timing.durationSeconds).toBeGreaterThan(timing.stops[1] ?? 0)
  })

  it('refuses timings for another text', () => {
    expect(() => timeNarration(LINES, steadyAlignment('Something else'))).toThrow(/does not match/)
  })
})

describe('recapProblems', () => {
  const good = () => {
    const timing = timeNarration(LINES, steadyAlignment(narrationOf(LINES), 0.5))
    return { ...timing, audioBytes: 1000 }
  }

  it('accepts a well-formed recap', () => {
    expect(recapProblems(good())).toEqual([])
  })

  it('rejects a recap that is too short or too long', () => {
    expect(recapProblems({ ...good(), durationSeconds: 30 })).toContainEqual(expect.stringMatching(/45–90/))
  })

  it('rejects stops out of order', () => {
    const r = good()
    expect(recapProblems({ ...r, stops: [...r.stops].reverse() })).toContainEqual(expect.stringMatching(/stops/))
  })

  it('rejects captions that do not match the narration', () => {
    const r = good()
    expect(recapProblems({ ...r, captions: r.captions.slice(1) })).toContainEqual(expect.stringMatching(/word for word/))
  })

  it('rejects audio over 1.5 MB', () => {
    expect(recapProblems({ ...good(), audioBytes: 2 * 1024 * 1024 })).toContainEqual(expect.stringMatching(/audio/))
  })
})
