// Each board on the real seeded lessons (server/db/seeds/042_ai-basics.sql), played through its tap path: it reports
// "done" with every change, and that report must match the shared aiRules.isDone on the same state.
import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { useState, type ComponentType } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { I18nProvider } from '../../../i18n/I18nProvider'
import {
  aiRules,
  type AiActivity,
  type AiNextWordActivity,
  type AiPixelsActivity,
  type AiSequenceActivity,
  type AiSortActivity,
  type AiState,
  type AiTrainActivity,
} from '../../../shared'
import { aiActivity } from '../../../testing/aiSeed'
import { MIN_TOUCH_TARGET } from '../../../theme/tokens'
import { AiBoard } from './AiBoard'
import { type BoardProps } from './boardProps'
import { NextWordBoard } from './NextWordBoard'
import { PixelsBoard } from './PixelsBoard'
import { SequenceBoard } from './SequenceBoard'
import { SortBoard } from './SortBoard'
import { TrainBoard } from './TrainBoard'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

type Report = { state: AiState; done: boolean }

/** Renders `Board` on `activity` from its first state, keeping each change; returns the reports so far. */
async function play<A extends AiActivity>(Board: ComponentType<BoardProps<A>>, activity: A): Promise<Report[]> {
  const reports: Report[] = []
  function Harness() {
    const [state, setState] = useState(() => aiRules.initialState(activity))
    const onChange = (next: AiState, done: boolean) => {
      reports.push({ state: next, done })
      setState(next)
    }
    return <Board activity={activity} state={state as never} onChange={onChange} readOnly={false} />
  }
  await render(
    <GestureHandlerRootView>
      <I18nProvider userLang="en">
        <Harness />
      </I18nProvider>
    </GestureHandlerRootView>,
  )
  return reports
}

const last = (reports: Report[]): Report => {
  const report = reports[reports.length - 1]
  if (!report) throw new Error('The board reported nothing')
  return report
}

/** The latest report says what the shared rules say about its state; `expected` is that answer. */
function expectReport(reports: Report[], activity: AiActivity, expected: boolean) {
  const report = last(reports)
  expect(report.done).toBe(aiRules.isDone(report.state, activity))
  expect(report.done).toBe(expected)
}

const press = (role: 'button' | 'checkbox', name: string) => fireEvent.press(screen.getByRole(role, { name }))

async function sortAll(activity: AiSortActivity, reports: Report[]) {
  const binLabel = (id: string) => activity.bins.find((b) => b.id === id)?.label ?? id
  const [first, ...rest] = activity.cards
  if (!first) throw new Error('No cards')
  // A wrong bin first: not done, and the card can come back out.
  const wrong = activity.bins.find((b) => b.id !== first.bin)?.id ?? ''
  await press('button', first.label)
  await press('button', `${binLabel(wrong)}: Put it here`)
  expectReport(reports, activity, false)
  await press('button', `Take it out: ${first.label}`)
  for (const card of [first, ...rest]) {
    if (card !== first) expectReport(reports, activity, false)
    await press('button', card.label)
    await press('button', `${binLabel(card.bin)}: Put it here`)
  }
  expectReport(reports, activity, true)
}

describe('AI boards', () => {
  it('SortBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('is-it-ai') as AiSortActivity
    const reports = await play(SortBoard, activity)
    await sortAll(activity, reports)
  })

  it('AiBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('ai-and-me') as AiSortActivity
    const reports = await play(AiBoard, activity as AiActivity)
    await sortAll(activity, reports)
  })

  it('TrainBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('data-is-food') as AiTrainActivity
    const reports = await play(TrainBoard, activity)

    // The 3 seeded examples score below the target.
    await press('button', 'Test it')
    expectReport(reports, activity, false)
    for (const e of activity.examples.filter((x) => !activity.start.includes(x.id))) {
      await press('checkbox', e.label)
      expectReport(reports, activity, false)
    }
    await press('button', 'Test it')
    expectReport(reports, activity, true)
  })

  it('SequenceBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('exact-instructions') as AiSequenceActivity
    const label = (id: string) => activity.steps.find((s) => s.id === id)?.label ?? id
    const reports = await play(SequenceBoard, activity)

    // The goal in reverse fails at its first step.
    for (const id of [...activity.goal].reverse()) await press('button', label(id))
    await press('button', 'Run')
    expectReport(reports, activity, false)
    for (const id of [...activity.goal].reverse()) await press('button', `Remove “${label(id)}”`)
    for (const id of activity.goal) {
      await press('button', label(id))
      expectReport(reports, activity, false)
    }
    await press('button', 'Run')
    expectReport(reports, activity, true)
  })

  it('PixelsBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('patterns-everywhere') as AiPixelsActivity
    const reports = await play(PixelsBoard, activity)
    const on = [...activity.target].flatMap((c, i) => (c === '1' ? [i] : []))

    await press('button', 'Check')
    expectReport(reports, activity, false)
    for (const i of on) {
      await press('checkbox', `Row ${Math.floor(i / activity.width) + 1}, column ${(i % activity.width) + 1}`)
      expectReport(reports, activity, false)
    }
    await press('button', 'Check')
    expectReport(reports, activity, true)
  })

  it('PixelsBoard cells are at least the minimum touch target', async () => {
    const activity = aiActivity('patterns-everywhere') as AiPixelsActivity
    await play(PixelsBoard, activity)

    const cells = screen.getAllByRole('checkbox')
    expect(cells).toHaveLength(activity.width * activity.height)
    for (const cell of cells) {
      const style = StyleSheet.flatten(cell.props.style) as { minWidth?: number; minHeight?: number }
      expect(style.minWidth).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
      expect(style.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
    }
  })

  it('NextWordBoard reports done exactly when aiRules.isDone is true', async () => {
    const activity = aiActivity('guess-the-next-word') as AiNextWordActivity
    const text = (id: string) => activity.words.find((w) => w.id === id)?.text ?? id
    const reports = await play(NextWordBoard, activity)

    const moves = activity.sentences.flatMap((sentence) => {
      const words: string[] = []
      for (let i = 0; i < sentence.length; i++) {
        const before = words[words.length - 1] ?? sentence.start
        const word = sentence.kind === 'likely' ? aiRules.nextWords(activity, before)[0]?.word : aiRules.leastLikely(activity, before)
        if (!word) throw new Error(`No next word after ${before}`)
        words.push(word)
      }
      return words.map((word) => ({ sentence, word }))
    })
    for (const [i, { sentence, word }] of moves.entries()) {
      const percent = aiRules.nextWords(activity, i === 0 || moves[i - 1]?.sentence !== sentence ? sentence.start : (moves[i - 1]?.word ?? '')).find((o) => o.word === word)?.percent
      await fireEvent.press(within(screen.getByTestId(`sentence-${sentence.id}`)).getByRole('button', { name: `${text(word)}, ${percent}%` }))
      expectReport(reports, activity, i === moves.length - 1)
    }
  })
})
