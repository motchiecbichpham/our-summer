import { render, screen } from '@testing-library/react-native'

import { Cover } from './Cover'

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

describe('Cover', () => {
  it('draws the cover with expo-image, which can show SVG covers (React Native Image cannot)', async () => {
    await render(<Cover url="/api/experiments/rainbow-milk/images/cover" alt="Swirls of colour on milk" />)
    expect(screen.getByLabelText('Swirls of colour on milk').type).toMatch(/ExpoImage/)
  })
})
