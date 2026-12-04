import { describe, expect, it } from 'vitest'
import { validateRecap } from '../content/validateRecap.js'
import {
  LINE_JOIN,
  narrationText,
  sourceProblems,
  timingFromAlignment,
  type VoiceAlignment,
  voiceRequest,
  type VoiceSource,
} from './recapVoice.js'

// The draft for lesson 4 (docs/recaps/data-is-food/en.script.json), from its seeded hook, big idea and recall.
const source: VoiceSource = {
  lines: [
    { text: "Hi, it's Pin! Remember our fruit sorter?", pose: 'talk' },
    { text: 'It called every apple a tomato.' },
    { text: "Why did that happen? Let's see if you remember.", pose: 'think', stopAfter: true },
    { text: "Thanks! Let's keep going.", pose: 'nod' },
    { text: 'When we gave the sorter more fruit, its test score changed.' },
    { text: 'So what does an AI need to get better at a task? Your turn.', pose: 'think', stopAfter: true },
    { text: 'Here is the big idea.', pose: 'point' },
    { text: 'An AI is only as good as its data.' },
    { text: 'Too few examples, or examples of only one kind, and it makes mistakes on anything new.' },
    { text: 'More good, varied data makes it better. See you next time!', pose: 'nod' },
  ],
}

/** A steady voice: each character takes `step` seconds, and the blank line between lines a `pause`. */
function steadyAlignment(text: string, step: number, pause: number): VoiceAlignment {
  const characters = [...text]
  const starts: number[] = []
  const ends: number[] = []
  let t = 0.3
  characters.forEach((c) => {
    const d = c === '\n' ? pause / LINE_JOIN.length : step
    starts.push(t)
    t += d
    ends.push(t)
  })
  return { characters, character_start_times_seconds: starts, character_end_times_seconds: ends }
}

describe('recap voice', () => {
  it('checks the script: text on every line and exactly 2 stops, not on the last line', () => {
    expect(sourceProblems(source)).toEqual([])
    expect(sourceProblems({ lines: source.lines.map((l) => ({ ...l, stopAfter: false })) })).toEqual([
      'lines: exactly 2 lines need "stopAfter": true (found 0)',
    ])
    expect(sourceProblems({ lines: [{ text: ' ' }] })).toContain('lines[0].text: is required')
  })

  it('asks ElevenLabs for timestamps, with a language code only for a v2.5 model', () => {
    const en = voiceRequest(source, 'en', { voiceId: 'voice id', modelId: 'eleven_multilingual_v2' })
    expect(en.url).toBe('https://api.elevenlabs.io/v1/text-to-speech/voice%20id/with-timestamps?output_format=mp3_44100_96')
    expect(en.body).toEqual({ text: narrationText(source), model_id: 'eleven_multilingual_v2' })
    expect(voiceRequest(source, 'vi', { voiceId: 'v', modelId: 'eleven_turbo_v2_5' }).body).toMatchObject({ language_code: 'vi' })
  })

  it('times a caption per line, the 2 stops after their lines, and a cue per pose; the result passes the recap rules', () => {
    const timing = timingFromAlignment(source, steadyAlignment(narrationText(source), 0.085, 0.8))
    expect(timing.captions.map((c) => c.text)).toEqual(source.lines.map((l) => l.text))
    expect(timing.captions[0]?.start).toBe(0)
    timing.captions.slice(1).forEach((c, i) => expect(c.start).toBe(timing.captions[i]?.end))
    expect(timing.captions[timing.captions.length - 1]?.end).toBe(timing.durationSeconds)
    // A stop is after its line's last word and before the next line starts.
    expect(timing.stops).toHaveLength(2)
    expect(timing.stops[0]).toBeGreaterThan(timing.captions[2]!.start)
    expect(timing.stops[0]).toBeLessThanOrEqual(timing.captions[3]!.start)
    expect(timing.cues.map((c) => c.pose)).toEqual(['talk', 'think', 'nod', 'think', 'point', 'nod'])
    expect(
      validateRecap({
        slug: 'data-is-food',
        lang: 'en',
        duration_seconds: timing.durationSeconds,
        stops: timing.stops,
        cues: timing.cues,
        captions: timing.captions,
        audio_bytes: 600_000,
        audio_type: 'audio/mpeg',
      }),
    ).toEqual([])
  })

  it('refuses an alignment for another text', () => {
    expect(() => timingFromAlignment(source, steadyAlignment('Something else', 0.1, 0.5))).toThrow('does not match')
  })
})
