import { describe, expect, it } from 'vitest'
import { type CoachCase } from '../db/coach.js'
import { parseCoach, parseCoachSetting } from '../routes/coachInput.js'
import { type CoachRequest } from '../types/coach.js'
import { checkDraft } from './check.js'
import { buildSituation, type Situation } from './context.js'
import { caseBlock, situationMessage, SYSTEM_PROMPT } from './prompt.js'

const caseStudy: CoachCase = {
  name: 'Fresh air for exam summer',
  mission: 'Make the robot glow and speak when the air gets stale.',
  storySetting: 'It is June in Hanoi.',
  characters: [{ name: 'Minh', role: 'Student, 14' }],
  devices: [
    { slug: 'gas-sensor', name: 'Gas sensor', shortDescription: 'Measures gases in the air.', purpose: 'Tells Bơ how stale the air is.' },
    { slug: 'robot-controller', name: 'Robot controller', shortDescription: 'The brain.', purpose: null },
  ],
  goal: [
    {
      action: 'connect_cable',
      subject: { device: 'gas-sensor', instance: 1, anchor: 'port' },
      target: { device: 'robot-controller', instance: 1, anchor: 'port-2' },
    },
    { action: 'attach', subject: { device: 'gas-sensor', instance: 1, anchor: null }, target: { device: 'module-panel', instance: 1, anchor: 'slot-gas' } },
  ],
}

const request = (over: Partial<CoachRequest> = {}): CoachRequest => ({
  lang: 'en',
  attempt: 1,
  rule: 'asked',
  level: 1,
  goalIndex: 0,
  device: 'gas-sensor',
  tried: null,
  progress: { done: 1, total: 2, errors: 0 },
  recent: [],
  ...over,
})

const situationOf = (over: Partial<CoachRequest> = {}): Situation => {
  const result = buildSituation(request(over), caseStudy)
  if (!result.ok) throw new Error(result.error)
  return result.situation
}

describe('coach input', () => {
  it('accepts a valid request and rejects bad ones', () => {
    expect(parseCoach(request()).ok).toBe(true)
    expect(parseCoach({ ...request(), rule: 'nope' }).ok).toBe(false)
    expect(parseCoach({ ...request(), level: 4 }).ok).toBe(false)
    expect(parseCoach({ ...request(), rule: 'idle', level: 3 }).ok).toBe(false)
    expect(parseCoach({ ...request(), lang: 'de' }).ok).toBe(false)
    expect(parseCoach({ ...request(), device: 'Gas Sensor' }).ok).toBe(false)
    expect(parseCoach({ ...request(), recent: ['c_1', 'c_2', 'c_3', 'c_4'] }).ok).toBe(false)
    expect(parseCoach({ ...request(), progress: { done: 3, total: 2, errors: 0 } }).ok).toBe(false)
    expect(parseCoach({ ...request(), tried: { action: 'fly' } }).ok).toBe(false)
  })

  it('parses the setting', () => {
    expect(parseCoachSetting({ coachEnabled: false })).toEqual({ ok: true, value: false })
    expect(parseCoachSetting({ coachEnabled: 'no' }).ok).toBe(false)
  })
})

describe('what the model may know', () => {
  it('rejects devices and goals that are not in the case', () => {
    expect(buildSituation(request({ device: 'speaker' }), caseStudy).ok).toBe(false)
    expect(buildSituation(request({ goalIndex: 9 }), caseStudy).ok).toBe(false)
  })

  it('never gives target anchors below level 3', () => {
    for (const level of [1, 2] as const) {
      const prompt = situationMessage(situationOf({ level }), [])
      expect(prompt).not.toContain('port-2')
      expect(prompt).not.toContain('{to}')
      expect(prompt).not.toContain('{action}')
    }
    expect(situationOf({ level: 1 }).allowed).toEqual(['device'])
    expect(situationOf({ level: 2 }).allowed).toEqual(['device', 'target'])
  })

  it('gives the exact step only at level 3, as placeholders', () => {
    const s = situationOf({ level: 3 })
    expect(s.allowed).toEqual(['device', 'target', 'action', 'from', 'to'])
    expect(s.action).toBe('connect_cable')
    expect(situationMessage(s, [])).not.toContain('port-2')
  })

  it('warns about what was tried, never where it goes', () => {
    const tried = {
      action: 'connect_cable' as const,
      subject: { device: 'gas-sensor', instance: 1, anchor: 'port' },
      target: { device: 'robot-controller', instance: 1, anchor: 'port-1' },
    }
    const s = situationOf({ rule: 'repeat_mistake', level: 2, tried })
    expect(s.kind).toBe('warn')
    expect(s.allowed).toEqual(['device', 'tried'])
    expect(s.family).toBeNull()
  })

  it('names scenery targets without a device row', () => {
    const s = situationOf({ goalIndex: 1, level: 2 })
    expect(s.named.find((n) => n.placeholder === 'target')?.name).toBe('(a part of the kit)')
  })

  it('puts only public case content in the prompt', () => {
    const text = SYSTEM_PROMPT + caseBlock(caseStudy, 'vi') + situationMessage(situationOf(), ['Hello'])
    expect(text).toContain('Gas sensor')
    expect(text).not.toMatch(/@|nickname|email/i)
  })
})

describe('output checks', () => {
  const ok = (text: string, lang: 'en' | 'fr' | 'vi' = 'en', allowed = ['device'] as const) =>
    checkDraft({ text, pose: 'think' }, lang, [...allowed])

  it('accepts a short message with allowed placeholders', () => {
    expect(ok('Look at the photo: what is the {device} joined to?')).toEqual({
      ok: true,
      draft: { text: 'Look at the photo: what is the {device} joined to?', pose: 'think' },
    })
  })

  it('rejects placeholders the level does not allow, and stray braces', () => {
    expect(ok('Plug it into {to}.').ok).toBe(false)
    expect(ok('Plug it {into.').ok).toBe(false)
  })

  it('rejects long, multi-line, marked-up or linked text, and bad poses', () => {
    expect(ok('a'.repeat(161)).ok).toBe(false)
    expect(ok('Line one\nline two').ok).toBe(false)
    expect(ok('**Look** here').ok).toBe(false)
    expect(ok('See https://example.com').ok).toBe(false)
    expect(checkDraft({ text: 'Hi', pose: 'dance' }, 'en', []).ok).toBe(false)
    expect(checkDraft('Hi', 'en', []).ok).toBe(false)
  })

  it('checks the language roughly', () => {
    expect(ok('Nhìn vào ảnh: {device} được nối với gì vậy bạn?', 'vi').ok).toBe(true)
    expect(ok('Look at the photo and think about what it is joined to.', 'vi').ok).toBe(false)
    expect(ok('Nhìn vào ảnh nhé', 'en').ok).toBe(false)
    expect(ok('Regarde la photo : à quoi est relié {device} ?', 'fr').ok).toBe(true)
  })
})
