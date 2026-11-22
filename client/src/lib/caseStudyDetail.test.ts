import { describe, expect, it } from 'vitest'
import { experimentProofKeys, learnerLine, paragraphs } from './caseStudyDetail'

describe('learnerLine', () => {
  it.each([
    [0, { key: 'cta.proofFirst' }],
    [9, { key: 'cta.proofFirst' }],
    [10, { key: 'cta.proofCount', n: 10 }],
    [99, { key: 'cta.proofCount', n: 99 }],
    [100, { key: 'cta.proofMany', n: 100 }],
    [250, { key: 'cta.proofMany', n: 200 }],
    [999, { key: 'cta.proofMany', n: 900 }],
    [1234, { key: 'cta.proofMany', n: 1000 }],
  ])('%i learners', (count, expected) => {
    expect(learnerLine(count)).toEqual(expected)
  })
})

describe('learnerLine with experiment wording', () => {
  it.each([
    [0, { key: 'labCta.proofFirst' }],
    [9, { key: 'labCta.proofFirst' }],
    [10, { key: 'labCta.proofCount', n: 10 }],
    [99, { key: 'labCta.proofCount', n: 99 }],
    [100, { key: 'labCta.proofMany', n: 100 }],
    [250, { key: 'labCta.proofMany', n: 200 }],
    [1234, { key: 'labCta.proofMany', n: 1000 }],
  ])('%i learners', (count, expected) => {
    expect(learnerLine(count, experimentProofKeys)).toEqual(expected)
  })
})

describe('paragraphs', () => {
  it('splits on blank lines and drops empty ones', () => {
    expect(paragraphs('One.\n\nTwo\nstill two.\n\n\n  Three.  ')).toEqual(['One.', 'Two\nstill two.', 'Three.'])
    expect(paragraphs('')).toEqual([])
  })
})
