import { describe, expect, it } from 'vitest'
import { type RecapObject, validateRecap } from './validateRecap.js'

// Lesson 1's seeded big idea (server/db/seeds/042_ai-basics.sql), cut into caption lines.
const LINES = [
  'A normal program follows rules that a person wrote, step by step.',
  'An AI program is different:',
  'it learns patterns from lots of examples,',
  'then uses them on things it has never seen.',
]

const captionsOver = (duration: number) =>
  LINES.map((text, i) => ({ start: (i * duration) / LINES.length, end: ((i + 1) * duration) / LINES.length, text }))

const recap = (over: Partial<RecapObject> = {}): RecapObject => ({
  slug: 'is-it-ai',
  lang: 'en',
  duration_seconds: 60,
  stops: [20, 45],
  cues: [
    { at: 0, pose: 'talk' },
    { at: 19, pose: 'think' },
    { at: 50, pose: 'point' },
  ],
  captions: captionsOver(over.duration_seconds ?? 60),
  audio_bytes: 900_000,
  audio_type: 'audio/mpeg',
  ...over,
})

const paths = (r: RecapObject) => validateRecap(r).map((p) => p.path)

describe('validateRecap', () => {
  it('accepts a 60-second recap with 2 stops, ordered cues and captions over the whole narration', () => {
    expect(validateRecap(recap())).toEqual([])
  })

  it('BR-4: refuses a recap shorter than 45 s or longer than 90 s', () => {
    expect(paths(recap({ duration_seconds: 44 }))).toEqual(['duration_seconds'])
    expect(paths(recap({ duration_seconds: 91 }))).toEqual(['duration_seconds'])
  })

  it('FR-3: needs exactly 2 increasing stops inside the recap', () => {
    expect(paths(recap({ stops: [20] }))).toEqual(['stops'])
    expect(paths(recap({ stops: [45, 20] }))).toEqual(['stops[1]'])
    expect(paths(recap({ stops: [20, 60] }))).toEqual(['stops[1]'])
    expect(paths(recap({ stops: [0, 20] }))).toEqual(['stops[0]'])
  })

  it('needs cues in time order with a known pose', () => {
    expect(paths(recap({ cues: [{ at: 0, pose: 'dance' }] }))).toEqual(['cues[0].pose'])
    expect(paths(recap({ cues: [{ at: 10, pose: 'nod' }, { at: 5, pose: 'nod' }] }))).toEqual(['cues[1].at'])
  })

  it('T-1: captions cover the narration: no overlap, no long silence, nothing past the end', () => {
    const captions = captionsOver(60)
    expect(paths(recap({ captions: [] }))).toEqual(['captions'])
    expect(paths(recap({ captions: captions.slice(0, 3) }))).toEqual(['captions'])
    expect(paths(recap({ captions: [captions[0], { ...captions[1], start: 10 }, ...captions.slice(2)] }))).toEqual([
      'captions[1].start',
    ])
    expect(paths(recap({ captions: [...captions.slice(0, 3), { ...captions[3], end: 61 }] }))).toEqual(['captions[3]'])
  })

  it('BR-2: refuses empty or placeholder caption text', () => {
    const captions = captionsOver(60)
    expect(paths(recap({ captions: [{ ...captions[0], text: ' ' }, ...captions.slice(1)] }))).toEqual(['captions[0].text'])
    expect(paths(recap({ captions: [{ ...captions[0], text: 'Lorem ipsum' }, ...captions.slice(1)] }))).toEqual([
      'captions[0].text',
    ])
  })

  it('NFR-1: audio is at most 1.5 MB, in a type browsers play', () => {
    expect(paths(recap({ audio_bytes: 1.5 * 1024 * 1024 + 1 }))).toEqual(['audio'])
    expect(paths(recap({ audio_type: 'video/mp4' }))).toEqual(['audio_type'])
  })
})
