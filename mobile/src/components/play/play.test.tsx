import { fireEvent, render, screen } from '@testing-library/react-native'

import { I18nProvider } from '../../i18n/I18nProvider'
import { tokens } from '../../theme/tokens'
import { FeedbackLine } from './FeedbackLine'
import { PlayTop } from './PlayTop'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const PROGRESS = { done: 1, total: 3, label: 'Steps done', text: 'Step 1 of 3' }
const colorOf = (element: { props: { style?: unknown } }) => (Object.assign({}, ...[element.props.style].flat(Infinity).filter(Boolean)) as { backgroundColor?: string }).backgroundColor

describe('PlayTop', () => {
  it('names the activity, its time and its progress, and leaves with the ✕', async () => {
    const onBack = jest.fn()
    await render(<PlayTop title="Mini volcano" onBack={onBack} backLabel="Exit" timer={{ seconds: 65, label: 'Time' }} progress={PROGRESS} />)
    expect(screen.getByRole('heading', { name: 'Mini volcano' })).toBeTruthy()
    expect(screen.getByLabelText('Time: 1:05')).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: 'Steps done' })).toHaveAccessibilityValue({ now: 1, max: 3, text: 'Step 1 of 3' })
    await fireEvent.press(screen.getByRole('link', { name: 'Exit' }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('shows a piece per step: done, current, to come', async () => {
    await render(<PlayTop steps title="Mini volcano" onBack={() => {}} backLabel="Exit" timer={null} progress={PROGRESS} />)
    expect(screen.getAllByTestId('play-step', { includeHiddenElements: true }).map(colorOf)).toEqual([tokens.color.green, tokens.color.sun, tokens.color.surface])
    expect(screen.queryByRole('timer')).toBeNull()
  })
})

describe('FeedbackLine', () => {
  const line = (feedback: Parameters<typeof FeedbackLine>[0]['feedback']) => (
    <I18nProvider>
      <FeedbackLine feedback={feedback} hint="Pick a card." />
    </I18nProvider>
  )

  it('hints until there is feedback, then marks it with more than a colour', async () => {
    const { rerender } = await render(line(null))
    expect(screen.getByText('Pick a card.')).toBeTruthy()
    await rerender(line({ tone: 'error', text: 'Not that bin.' }))
    expect(screen.getByText('Not that bin.')).toBeTruthy()
    expect(screen.getByText('✕', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.queryByText('Pick a card.')).toBeNull()
  })

  it('leaves Pin’s own words unmarked', async () => {
    await render(line({ tone: 'plain', text: 'Look at the tray.' }))
    expect(screen.getByText('Look at the tray.')).toBeTruthy()
    for (const mark of ['✕', '⚠', '✓']) expect(screen.queryByText(mark, { includeHiddenElements: true })).toBeNull()
  })
})
