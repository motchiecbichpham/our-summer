import { render, screen } from '@testing-library/react-native'

import HomeScreen from '../app/index'

describe('HomeScreen', () => {
  it('shows the app name read from the shared client messages', async () => {
    await render(<HomeScreen />)
    expect(screen.getByText('Our Summer')).toBeTruthy()
  })
})
