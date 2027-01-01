import { type MessageKey } from '../../shared'
import { type Fact, type Tone } from '../ui'

// How the facts that every section shares look: the difficulty, the minutes. One table, so a mission, a course and an
// experiment show them the same way.

const DIFFICULTY_TONES: Record<number, Tone> = { 1: 'green', 2: 'sun', 3: 'coral' }

type Translate = (key: MessageKey, params?: Record<string, string | number>) => string

export const difficultyView = (difficulty: number, t: Translate): { label: string; tone: Tone } => ({
  label: t(`difficulty.${difficulty}` as MessageKey),
  tone: DIFFICULTY_TONES[difficulty] ?? 'neutral',
})

export const minutesFact = (minutes: number, t: Translate): Fact => ({ icon: 'timer', label: t('cases.minutes', { n: minutes }), tone: 'sky' })

export const difficultyFact = (difficulty: number, t: Translate): Fact => ({ icon: 'difficulty', ...difficultyView(difficulty, t) })
