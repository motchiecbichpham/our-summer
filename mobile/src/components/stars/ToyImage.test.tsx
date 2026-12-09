import { act, render, screen } from '@testing-library/react-native'

import { assetUrl } from '../../api/client'
import { tokens } from '../../theme/tokens'
import { ToyImage } from './ToyImage'

// The real expo-image draws through a native view; this stand-in keeps its props so the test can read them.
jest.mock('expo-image', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native')
  return { Image: (props: Record<string, unknown>) => <View testID="expo-image" {...props} /> }
})

/** The frame is aria-hidden (the toy's name is text beside it), so queries must look inside hidden elements. */
const HIDDEN = { includeHiddenElements: true }
const URL = '/api/device-hub/toy-tin-robot/images/front-right?v=seed'

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

describe('ToyImage', () => {
  it('draws the SVG view with expo-image from the API URL', async () => {
    await render(<ToyImage url={URL} size={64} />)
    const image = screen.getByTestId('expo-image', HIDDEN)
    expect(image.props.source).toEqual({ uri: assetUrl(URL) })
    expect(image.props.tintColor).toBeUndefined()
  })

  it('tints a locked toy into a silhouette', async () => {
    await render(<ToyImage url={URL} size={64} locked />)
    expect(screen.getByTestId('expo-image', HIDDEN).props.tintColor).toBe(tokens.color['line-strong'])
  })

  it('leaves the frame empty when the image fails, with no placeholder art', async () => {
    await render(<ToyImage url={URL} size={64} />)
    await act(async () => {
      screen.getByTestId('expo-image', HIDDEN).props.onError({ error: 'boom' })
    })
    expect(screen.queryByTestId('expo-image', HIDDEN)).toBeNull()
  })
})
