import { fireEvent, render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { DISABLED_OPACITY, MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Avatar, Button, Card, EmptyState, ErrorState, IconButton, ListItem, Pill, ScreenHeader, Spinner, SvgImage } from './index'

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

  it('shows the pressed style while held', async () => {
    await render(<Button label="Start it" onPress={() => {}} />)
    const button = screen.getByRole('button', { name: 'Start it' })
    expect(flatStyle(button).backgroundColor).toBe(tokens.color.green)
    await fireEvent(button, 'pressIn')
    expect(flatStyle(screen.getByRole('button', { name: 'Start it' })).backgroundColor).toBe(tokens.color['green-2'])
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

  it('has a quiet ghost variant', async () => {
    await render(<Button label="Skip" variant="ghost" onPress={() => {}} />)
    expect(flatStyle(screen.getByRole('button', { name: 'Skip' })).backgroundColor).toBe('transparent')
  })

  it('has a yellow variant that sinks while held', async () => {
    await render(<Button label="Again" variant="amber" onPress={() => {}} />)
    const button = screen.getByRole('button', { name: 'Again' })
    expect(flatStyle(button)).toMatchObject({ backgroundColor: tokens.color.amber, borderColor: tokens.color.ink })
    await fireEvent(button, 'pressIn')
    expect(flatStyle(screen.getByRole('button', { name: 'Again' })).transform).toEqual([{ translateY: 1 }])
  })

  it('reads out as expanded or collapsed when it folds something', async () => {
    await render(<Button label="Show" expanded={false} onPress={() => {}} />)
    expect(screen.getByRole('button', { name: 'Show' })).toBeCollapsed()
  })
})

describe('Card', () => {
  it('renders its eyebrow and children', async () => {
    await render(
      <Card eyebrow="Chemistry Lab">
        <Text>Rainbow milk</Text>
      </Card>,
    )
    expect(screen.getByText('Chemistry Lab')).toBeTruthy()
    expect(screen.getByText('Rainbow milk')).toBeTruthy()
  })

  it('draws a ring when highlighted', async () => {
    await render(<Card testID="card" highlighted><Text>x</Text></Card>)
    expect(flatStyle(screen.getByTestId('card')).borderColor).toBe(tokens.color.ink)
  })
})

describe('Pill', () => {
  it('renders its label in the tone colour', async () => {
    await render(<Pill label="Beginner" tone="green" testID="pill" />)
    expect(screen.getByText('Beginner')).toBeTruthy()
    expect(flatStyle(screen.getByTestId('pill')).backgroundColor).toBe(tokens.color.green)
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
    expect(flatStyle(circle)).toMatchObject({ width: 48, height: 48, borderRadius: 24, backgroundColor: tokens.color.amber })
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
    expect(flatStyle(screen.getByRole('heading', { name: 'Practice' }))).toMatchObject({ flex: 1, textAlign: 'center', fontFamily: fontFamily.extraBold })
    const [left, right] = ['left', 'right'].map((side) => flatStyle(screen.getByTestId(`screen-header-${side}`, { includeHiddenElements: true })).width)
    expect(left).toBe(MIN_TOUCH_TARGET)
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
