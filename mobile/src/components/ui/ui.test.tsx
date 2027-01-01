import { fireEvent, render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Avatar, Button, Card, Chip, EmptyState, ErrorState, FactTiles, FilterChip, IconButton, ListItem, Pill, ProgressBar, ScreenHeader, Spinner, SvgImage } from './index'

jest.mock('expo-router', () => ({ useRouter: () => ({ back: mockBack, replace: mockReplace, canGoBack: () => mockCanGoBack }) }))
const mockBack = jest.fn()
const mockReplace = jest.fn()
let mockCanGoBack = true

const flatStyle = (element: { props: { style?: unknown } }) =>
  Object.assign({}, ...[element.props.style].flat(Infinity).filter(Boolean)) as Record<string, unknown>

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn()
    await render(<Button label="Start it" onPress={onPress} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Start it' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('sinks onto its edge while held', async () => {
    await render(<Button label="Start it" onPress={() => {}} />)
    const button = screen.getByRole('button', { name: 'Start it' })
    expect(flatStyle(button)).toMatchObject({ backgroundColor: tokens.color.sun })
    expect(flatStyle(button).transform).toBeUndefined()
    await fireEvent(button, 'pressIn')
    expect(flatStyle(screen.getByRole('button', { name: 'Start it' })).transform).toEqual([{ translateY: expect.any(Number) }])
  })

  it('leaves the arrow of a shared text out of sight, but keeps the name', async () => {
    await render(<Button label="Start it →" onPress={() => {}} />)
    expect(screen.getByRole('button', { name: 'Start it →' })).toBeTruthy()
    expect(screen.getByText('Start it')).toBeTruthy()
  })

  it('ignores presses and says so when disabled', async () => {
    const onPress = jest.fn()
    await render(<Button label="Start it" onPress={onPress} disabled />)
    const button = screen.getByRole('button', { name: 'Start it' })
    await fireEvent.press(button)
    expect(onPress).not.toHaveBeenCalled()
    expect(button).toBeDisabled()
    expect(flatStyle(button).opacity).toBe(DISABLED_OPACITY)
  })

  it('has a white secondary variant', async () => {
    await render(<Button label="Skip" variant="secondary" onPress={() => {}} />)
    expect(flatStyle(screen.getByRole('button', { name: 'Skip' })).backgroundColor).toBe(tokens.color.surface)
  })

  it('reads out as expanded or collapsed when it folds something', async () => {
    await render(<Button label="Show" expanded={false} onPress={() => {}} />)
    expect(screen.getByRole('button', { name: 'Show' })).toBeCollapsed()
  })
})

describe('Card', () => {
  it('renders its eyebrow and children', async () => {
    await render(
      <Card title="Chemistry Lab">
        <Text>Rainbow milk</Text>
      </Card>,
    )
    expect(screen.getByText('Chemistry Lab')).toBeTruthy()
    expect(screen.getByText('Rainbow milk')).toBeTruthy()
  })

  it('draws a ring when highlighted', async () => {
    await render(<Card testID="card" highlighted><Text>x</Text></Card>)
    expect(flatStyle(screen.getByTestId('card')).borderColor).toBe(tokens.color.purple)
  })
})

describe('Pill', () => {
  it('renders its label in the tone colour', async () => {
    await render(<Pill label="Beginner" tone="green" testID="pill" />)
    expect(screen.getByText('Beginner')).toBeTruthy()
    expect(flatStyle(screen.getByTestId('pill')).backgroundColor).toBe(tokens.color['green-soft'])
  })
})

describe('ListItem', () => {
  it('is a link with its title and subtitle', async () => {
    const onPress = jest.fn()
    await render(<ListItem title="Chemistry Lab" subtitle="4 experiments" onPress={onPress} />)
    expect(screen.getByText('4 experiments')).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: /Chemistry Lab/ }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('EmptyState', () => {
  it('shows the title and body, without an action by default', async () => {
    await render(<EmptyState title="Nothing yet" body="Check back soon." />)
    expect(screen.getByText('Nothing yet')).toBeTruthy()
    expect(screen.getByText('Check back soon.')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows an action when given one', async () => {
    const onPress = jest.fn()
    await render(<EmptyState title="Nothing yet" action={{ label: 'Look around', onPress }} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Look around' }))
    expect(onPress).toHaveBeenCalled()
  })
})

describe('ErrorState', () => {
  it('shows the message and retries', async () => {
    const onRetry = jest.fn()
    await render(<ErrorState message="We couldn't load it." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/We couldn't load it\./)
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('takes its own retry label', async () => {
    await render(<ErrorState message="Oops" onRetry={() => {}} retryLabel="Reload" />)
    expect(screen.getByRole('button', { name: 'Reload' })).toBeTruthy()
  })
})

describe('Spinner', () => {
  it('names what is loading', async () => {
    await render(<Spinner label="Loading your first mission" />)
    expect(screen.getByRole('progressbar', { name: 'Loading your first mission' })).toBeTruthy()
  })
})

describe('SvgImage', () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
  })

  it('is hidden from screen readers without a label, and an image with one', async () => {
    const { rerender } = await render(<SvgImage url="/api/device-hub/dht22/images/top" size={64} />)
    expect(screen.queryByRole('image')).toBeNull()
    await rerender(<SvgImage url="/api/device-hub/dht22/images/top" size={64} label="DHT22, top" />)
    expect(screen.getByRole('image', { name: 'DHT22, top' })).toBeTruthy()
  })
})

describe('Avatar', () => {
  it('shows the upper-cased first letter at the given size, hidden from screen readers', async () => {
    await render(<Avatar nickname=" mai" size={48} />)
    expect(screen.queryByText('M')).toBeNull()
    expect(screen.getByText('M', { includeHiddenElements: true })).toBeTruthy()
    const circle = screen.getByTestId('avatar', { includeHiddenElements: true })
    expect(flatStyle(circle)).toMatchObject({ width: 48, height: 48, borderRadius: 24, backgroundColor: tokens.color.purple })
  })

  it('looks the same at every size but the size', async () => {
    await render(
      <>
        <Avatar nickname="a" size={48} />
        <Avatar nickname="a" size={104} />
      </>,
    )
    const [small, large] = screen.getAllByTestId('avatar', { includeHiddenElements: true }).map(flatStyle)
    expect({ ...small, width: 0, height: 0, borderRadius: 0 }).toEqual({ ...large, width: 0, height: 0, borderRadius: 0 })
  })
})

describe('IconButton', () => {
  it('is named by its label and calls onPress', async () => {
    const onPress = jest.fn()
    await render(<IconButton icon="edit" accessibilityLabel="Edit Nickname" onPress={onPress} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Edit Nickname' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('can be a link', async () => {
    await render(<IconButton icon="back" role="link" accessibilityLabel="Back" onPress={() => {}} />)
    expect(screen.getByRole('link', { name: 'Back' })).toBeTruthy()
  })
})

describe('ScreenHeader', () => {
  it('centres the title, in the title style, between equal sides', async () => {
    await render(<ScreenHeader title="Practice" />)
    expect(flatStyle(screen.getByRole('heading', { name: 'Practice' }))).toMatchObject({ flex: 1, textAlign: 'center', fontFamily: fontFamily.title })
    const [left, right] = ['left', 'right'].map((side) => flatStyle(screen.getByTestId(`screen-header-${side}`, { includeHiddenElements: true })).width)
    expect(left).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET)
    expect(right).toBe(left)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('goes back to the previous screen, or to the fallback when there is none', async () => {
    await render(<ScreenHeader title="Rainbow milk" backFallback="/chemistry-lab" />)
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    expect(mockBack).toHaveBeenCalledTimes(1)
    expect(mockReplace).not.toHaveBeenCalled()

    mockCanGoBack = false
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    expect(mockBack).toHaveBeenCalledTimes(1)
    expect(mockReplace).toHaveBeenCalledWith('/chemistry-lab')
  })
})

describe('Chip and FilterChip', () => {
  it('is a button only when it does something', async () => {
    const onPress = jest.fn()
    await render(
      <>
        <Chip label="0:12" />
        <Chip label="Steps" onPress={onPress} />
      </>,
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
    await fireEvent.press(screen.getByRole('button', { name: 'Steps' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('says when a filter is chosen', async () => {
    await render(<FilterChip label="Beginner" selected onPress={() => {}} />)
    expect(screen.getByRole('button', { name: 'Beginner' })).toBeSelected()
  })
})

describe('ProgressBar', () => {
  it.each([
    [0.5, '50%'],
    [1.4, '100%'],
    [-1, '0%'],
    [Number.NaN, '0%'],
  ])('fills %s of its track as %s', async (ratio, width) => {
    await render(<ProgressBar ratio={ratio} a11y={{ label: 'Progress', max: 8, now: 4, text: '4 of 8' }} />)
    expect(flatStyle(screen.getByTestId('progress-fill', { includeHiddenElements: true })).width).toBe(width)
    expect(screen.getByRole('progressbar', { name: 'Progress' })).toHaveAccessibilityValue({ max: 8, now: 4, text: '4 of 8' })
  })
})

describe('FactTiles', () => {
  it('shows every fact', async () => {
    await render(<FactTiles facts={[{ icon: 'timer', label: '15 min', tone: 'sky' }, { icon: 'age', label: 'Primary', tone: 'sun' }]} />)
    expect(screen.getByText('15 min')).toBeTruthy()
    expect(screen.getByText('Primary')).toBeTruthy()
  })
})
