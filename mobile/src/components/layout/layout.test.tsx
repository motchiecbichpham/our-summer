import { fireEvent, render, screen } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'

import { I18nProvider } from '../../i18n/I18nProvider'
import { Grid, NumberedList, ScenePage } from './index'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
const mockReplace = jest.fn()
jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), replace: mockReplace, canGoBack: () => false }) }))
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default)

describe('ScenePage', () => {
  it('goes back to its fallback when nothing is behind', async () => {
    await render(
      <I18nProvider>
        <ScenePage scene="lab" heroHeight={200} backFallback="/learn">
          <Text>Body</Text>
        </ScenePage>
      </I18nProvider>,
    )
    expect(screen.getByText('Body')).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    expect(mockReplace).toHaveBeenCalledWith('/learn')
  })

  it('leaves an activity with its own ✕, in place of Back', async () => {
    const onPress = jest.fn()
    await render(
      <ScenePage scene="done" heroHeight={200} close={{ label: 'Exit', onPress }}>
        <Text>Body</Text>
      </ScenePage>,
    )
    await fireEvent.press(screen.getByRole('link', { name: 'Exit' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('link', { name: 'Back' })).toBeNull()
  })

  it('lets its scene grow with what lies over it (a large system text)', async () => {
    await render(
      <ScenePage scene="lab" heroHeight={200}>
        <Text>Body</Text>
      </ScenePage>,
    )
    const style = StyleSheet.flatten(screen.getByTestId('scene-hero').props.style)
    expect(style.minHeight).toBeGreaterThanOrEqual(200)
    expect(style.height).toBeUndefined()
  })
})

describe('Grid', () => {
  it('shows every child, also when the last row is not full', async () => {
    await render(
      <Grid columns={2}>
        {['a', 'b', 'c'].map((name) => (
          <Text key={name}>{name}</Text>
        ))}
      </Grid>,
    )
    for (const name of ['a', 'b', 'c']) expect(screen.getByText(name)).toBeTruthy()
  })
})

describe('NumberedList', () => {
  it('shows each text in order', async () => {
    await render(<NumberedList items={[{ key: 1, text: 'Pour' }, { key: 2, text: 'Stir', tag: 'Done' }]} textTestID="item" />)
    expect(screen.getAllByTestId('item').map((item) => item.props.children)).toEqual(['Pour', 'Stir'])
    expect(screen.getByText('Done')).toBeTruthy()
  })
})
