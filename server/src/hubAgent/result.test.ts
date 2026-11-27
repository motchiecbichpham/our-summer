import { describe, expect, it } from 'vitest'
import { parseRoundBlock, simSummary, toDraftResult, type SeedRow } from './result.js'

const reply = (json: string) => `I rendered the views and checked the markers.\n\n\`\`\`json\n${json}\n\`\`\`\n`

describe('the end of a design round', () => {
  it('reads the last JSON block of the reply', () => {
    expect(
      parseRoundBlock(
        `${reply('{"ok": false, "reason": "first"}')}${reply(
          '{"ok": true, "slug": "dht22", "assumptions": ["Grille has 7 slots", {"text": "NC pin unconnected", "unverified": true}]}',
        )}`,
      ),
    ).toEqual({
      ok: true,
      slug: 'dht22',
      assumptions: [
        { text: 'Grille has 7 slots', unverified: false },
        { text: 'NC pin unconnected', unverified: true },
      ],
    })
    expect(parseRoundBlock(reply('{"ok": false, "reason": "too vague: which sensor?"}'))).toEqual({
      ok: false,
      reason: 'too vague: which sensor?',
    })
  })

  it('reports a missing or broken block', () => {
    expect(parseRoundBlock('Done!')).toHaveProperty('error')
    expect(parseRoundBlock(reply('{ok: true}'))).toHaveProperty('error')
    expect(parseRoundBlock(reply('{"ok": true, "slug": "Not A Slug"}'))).toHaveProperty('error')
  })

  it('builds the draft result from the seed row, adding its unverified facts', () => {
    const row: SeedRow = {
      slug: 'dht22',
      shelf: 'iot',
      category: 'senses',
      name: 'DHT22',
      role: 'Air temperature and humidity',
      modelledOn: 'DHT22 / AM2302 in a header socket',
      model: {
        parts: [],
        sim: {
          archetype: 'digital_sensor',
          source: 'https://example.com/am2302.pdf',
          pins: [{ name: 'VCC' }, { name: 'DATA' }],
          behaviour: [{ marker: 'SENSE' }],
        },
      },
      translations: {
        fr: { name: 'DHT22', role: 'r', modelled_on: 'm' },
        vi: { name: 'DHT22', role: 'r', modelled_on: 'm' },
      },
      warnings: [],
      unverified: ['pins.NC: purpose'],
    }
    const result = toDraftResult(row, { slug: 'dht22', assumptions: [{ text: 'a', unverified: false }] }, 'iot')
    expect(result).toMatchObject({
      slug: 'dht22',
      category: 'senses',
      assumptions: [
        { text: 'a', unverified: false },
        { text: 'pins.NC: purpose', unverified: true },
      ],
      sim: { archetype: 'digital_sensor', pins: ['VCC', 'DATA'], behaviour: ['SENSE'], source: 'https://example.com/am2302.pdf' },
    })
    expect(result).not.toHaveProperty('warnings')
    expect(toDraftResult(row, { slug: 'dht11', assumptions: [] }, 'iot')).toHaveProperty('error')
    expect(toDraftResult(row, { slug: 'dht22', assumptions: [] }, 'lab')).toHaveProperty('error')
    expect(simSummary(undefined)).toBeNull()
  })
})
