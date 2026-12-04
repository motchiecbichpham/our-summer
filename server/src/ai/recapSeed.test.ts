import { describe, expect, it } from 'vitest'
import { recapProblems, recapSeedSql, type RecapInput } from './recapSeed.js'

// Lesson 1's seeded big idea (server/db/seeds/042_ai-basics.sql), cut into caption lines.
const LINES = [
  'A normal program follows rules that a person wrote, step by step.',
  'An AI program is different:',
  'it learns patterns from lots of examples,',
  'then uses them on things it has never seen.',
]

const input = (over: Partial<RecapInput> = {}, reviewed = { script: true, voice: true, nativeSpeaker: true }): RecapInput => ({
  lang: 'fr',
  audio: Buffer.from([0xff, 0xfb, 0x90, 0x00]),
  audioType: 'audio/mpeg',
  script: {
    durationSeconds: 60,
    stops: [20, 45],
    cues: [{ at: 0, pose: 'talk' }],
    captions: LINES.map((text, i) => ({ start: i * 15, end: (i + 1) * 15, text })),
    reviewed,
  },
  ...over,
})

describe('recap seed', () => {
  it('BR-2: refuses a recap whose reviews are not all done; English needs no native-speaker review', () => {
    expect(recapProblems('is-it-ai', input())).toEqual([])
    expect(recapProblems('is-it-ai', input({}, { script: true, voice: false, nativeSpeaker: false })).map((p) => p.path)).toEqual([
      'reviewed.voice',
      'reviewed.nativeSpeaker',
    ])
    expect(recapProblems('is-it-ai', input({ lang: 'en' }, { script: true, voice: true, nativeSpeaker: false }))).toEqual([])
  })

  it('refuses a recap that breaks a content rule', () => {
    expect(recapProblems('is-it-ai', input({ audioType: 'audio/wav' })).map((p) => p.path)).toEqual(['audio_type'])
  })

  it('upserts by lesson and language, and keeps quoted text intact', () => {
    const sql = recapSeedSql('is-it-ai', [
      input({
        script: { ...input().script, captions: [{ start: 0, end: 60, text: 'It costs $json$ and $b64$ to quote.' }] },
      }),
    ])
    expect(sql).toContain("where al.slug = 'is-it-ai'")
    expect(sql).toContain('on conflict (lesson_id, lang) do update')
    expect(sql).toContain('$json1$')
    expect(sql).toContain('It costs $json$ and $b64$ to quote.')
    expect(sql).toContain(Buffer.from([0xff, 0xfb, 0x90, 0x00]).toString('base64'))
    expect(() => recapSeedSql("x'; drop table ai_lesson; --", [input()])).toThrow('Not a lesson slug')
  })
})
