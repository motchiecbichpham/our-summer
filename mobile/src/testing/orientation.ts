// The test side of the expo-screen-orientation mock (__mocks__/expo-screen-orientation.ts).
import * as ScreenOrientation from 'expo-screen-orientation'

type OrientationMock = { lockAsync: jest.Mock<Promise<void>, [number]>; __turn: () => void; __reset: () => void }

const mock = ScreenOrientation as unknown as OrientationMock

const NAMES: Record<number, string> = {
  [ScreenOrientation.OrientationLock.LANDSCAPE]: 'landscape',
  [ScreenOrientation.OrientationLock.PORTRAIT_UP]: 'portrait',
}

/** The locks the app asked for, in order. */
export const locks = (): string[] => mock.lockAsync.mock.calls.map(([lock]) => NAMES[lock] ?? String(lock))
export const refuseToTurn = () => mock.lockAsync.mockRejectedValue(new Error('cannot turn'))
export const turnPhone = () => mock.__turn()
export const resetOrientation = () => mock.__reset()
