import { describe, expect, it } from 'vitest'
import { type ExerciseCredit } from '../api/types'
import { translatorFor } from '../i18n/languages'
import { ageRangeLabel, creditText, durationLabel, helpNoteKey } from './exerciseText'

const en = translatorFor('en')

const credit: ExerciseCredit = {
  title: 'Where Am I?',
  people: 'written by Priya Venkatesh',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://freekidsbooks.org/',
  adapted: true,
}

describe('exerciseText', () => {
  it.each([
    [10, '10 minutes'],
    [1440, '1 day'],
    [10080, '7 days'],
  ])('shows %i minutes as %s', (minutes, label) => {
    expect(durationLabel(minutes, 'en', en)).toBe(label)
  })

  it('writes the age range in each language', () => {
    expect(ageRangeLabel('3-5', en)).toBe('Ages 3–5')
    expect(ageRangeLabel('11-12', translatorFor('fr'))).toBe('11–12 ans')
  })

  it('asks for an adult only with investigations', () => {
    expect(helpNoteKey('investigate')).toBe('exercise.noteAdult')
    expect(helpNoteKey('sort')).toBeNull()
  })

  it('says what changed only when the exercise is adapted', () => {
    expect(creditText(credit, en)).toBe('Adapted from "Where Am I?", written by Priya Venkatesh. Changes: text rewritten as an exercise.')
    expect(creditText({ ...credit, adapted: false }, en)).toBe('Inspired by "Where Am I?", written by Priya Venkatesh.')
  })
})
