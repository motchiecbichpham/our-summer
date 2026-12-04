import { describe, expect, it } from 'vitest'
import { recapView, toVtt, transcriptOf, vttTime } from './recap.js'

// Lesson 1's seeded big idea (server/db/seeds/042_ai-basics.sql), cut into caption lines.
const captions = [
  { start: 0, end: 4.5, text: 'A normal program follows rules that a person wrote, step by step.' },
  { start: 4.5, end: 6, text: 'An AI program is different:' },
  { start: 6, end: 75.25, text: 'it learns patterns from lots of examples,\n\nthen uses them on things it has never seen.' },
]

describe('recap media', () => {
  it('writes WebVTT timestamps', () => {
    expect(vttTime(0)).toBe('00:00:00.000')
    expect(vttTime(75.25)).toBe('00:01:15.250')
    expect(vttTime(3725.0004)).toBe('01:02:05.000')
  })

  it('FR-7: the WebVTT file and the transcript come from the same captions', () => {
    expect(toVtt(captions)).toBe(
      'WEBVTT\n\n' +
        '1\n00:00:00.000 --> 00:00:04.500\nA normal program follows rules that a person wrote, step by step.\n\n' +
        '2\n00:00:04.500 --> 00:00:06.000\nAn AI program is different:\n\n' +
        '3\n00:00:06.000 --> 00:01:15.250\nit learns patterns from lots of examples,\nthen uses them on things it has never seen.\n',
    )
    expect(transcriptOf(captions)).toBe(
      'A normal program follows rules that a person wrote, step by step. An AI program is different: ' +
        'it learns patterns from lots of examples,\n\nthen uses them on things it has never seen.',
    )
  })

  it('names versioned media URLs and labels the AI voice', () => {
    const view = recapView(
      { duration_seconds: 75.25, stops: [20, 50], cues: [{ at: 0, pose: 'talk' }], captions, audio_sha256: 'abcdef0123456789' },
      'is-it-ai',
      'vi',
    )
    expect(view).toEqual({
      durationSeconds: 75.25,
      stops: [20, 50],
      cues: [{ at: 0, pose: 'talk' }],
      captionsUrl: '/api/ai-lessons/is-it-ai/recap/vi/captions?v=abcdef012345',
      audioUrl: '/api/ai-lessons/is-it-ai/recap/vi/audio?v=abcdef012345',
      transcript: transcriptOf(captions),
      voice: 'ai',
    })
  })
})
