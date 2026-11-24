// The lab rules exist on both sides: the client shows errors, reactions and "done" live, the server decides what
// it records. This runs the shared benches (server/src/lab/fixtures.ts) through both; they must agree.
import { describe, expect, it } from 'vitest'
import * as server from '../../../../../server/src/lab/check'
import { LABS } from '../../../../../server/src/lab/fixtures'
import { benchErrors, filledContainers, isDone, labFactKey, reactionsIn } from './labBench'

const cases = LABS.flatMap(({ slug, rules, benches }) => benches.map((b) => ({ ...b, slug, rules })))

describe('client and server lab rules', () => {
  it.each(cases)('agree on $slug: "$name"', ({ bench, rules, errors, done }) => {
    const client = benchErrors(bench, rules).map((e) => `${e.kind}:${e.fact.subject.item}:${e.missing}`)
    expect(client).toEqual(server.benchErrors(bench, rules).map((e) => `${e.kind}:${e.fact.subject.item}:${e.missing}`))
    expect(client.map((e) => e.split(':').slice(0, 2).join(':'))).toEqual(errors)
    expect(isDone(bench, rules)).toBe(server.isDone(bench, rules))
    expect(isDone(bench, rules)).toBe(done)
    expect(bench.map(labFactKey)).toEqual(bench.map(server.labFactKey))
    for (const c of filledContainers(bench)) {
      const strip = (states: { reaction: { effect: string }; strength: string; tint: string | null }[]) =>
        states.map((s) => `${s.reaction.effect}:${s.strength}:${s.tint}`)
      expect(strip(reactionsIn(bench, c, rules))).toEqual(strip(server.reactionsIn(bench, c, rules)))
    }
  })
})
