import AsyncStorage from '@react-native-async-storage/async-storage'

import { skipToday, skippedToday } from './learningDisplay'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)

beforeEach(() => AsyncStorage.clear())

// The rules (per lab and round, until the next local day) are tested with the shared module; this is the AsyncStorage adapter.
describe('recall skip in AsyncStorage', () => {
  const morning = new Date(2026, 11, 9, 8)

  it('hides a round for the rest of that local day, then shows it again', async () => {
    await skipToday('mini-volcano', 1, morning)
    expect(await skippedToday('mini-volcano', 1, new Date(2026, 11, 9, 23, 59))).toBe(true)
    expect(await skippedToday('mini-volcano', 1, new Date(2026, 11, 10, 0, 1))).toBe(false)
  })

  it('keeps each experiment and round apart', async () => {
    await skipToday('mini-volcano', 1, morning)
    expect(await skippedToday('mini-volcano', 2, morning)).toBe(false)
    expect(await skippedToday('rainbow-milk', 1, morning)).toBe(false)
  })

  it('shows the round when the stored value is not readable, or storage fails', async () => {
    await AsyncStorage.setItem('our-summer.recall-skipped', '{not json')
    expect(await skippedToday('mini-volcano', 1, morning)).toBe(false)
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('blocked'))
    expect(await skippedToday('mini-volcano', 1, morning)).toBe(false)
  })
})
